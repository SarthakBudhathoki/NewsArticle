"use client";

import { useEffect, useState } from "react";

type Article = {
  id: number;
  title: string;
  category: string;
  createdAt: string;
};

type AdminStats = {
  totalArticles: number;
  byCategory: { category: string; count: number }[];
  latestTitle: string | null;
  latestDate: string | null;
};

export default function AdminPageClient() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("News");
  const [imagePath, setImagePath] = useState("");
  const [uploading, setUploading] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);

  const categories = ["News", "Tech", "Lifestyle", "Opinion", "Sports"];

  async function loadArticles() {
    const res = await fetch("/api/articles");
    if (!res.ok) {
      alert("Failed to load articles (maybe session expired)");
      return;
    }
    const data = await res.json();
    setArticles(data);
    setLoading(false);
  }

  async function loadStats() {
    const res = await fetch("/api/admin/stats");
    if (!res.ok) return;
    const data = await res.json();
    setStats(data);
  }

  useEffect(() => {
    loadArticles();
    loadStats();

    // ⏳ Session expiration notification (4 hours)
    const ttlMs = 4 * 60 * 60 * 1000;
    const timer = setTimeout(() => {
      alert("Your admin session has expired. Please log in again.");
      window.location.href = "/admin/login";
    }, ttlMs);

    return () => clearTimeout(timer);
  }, []);

  async function handlePublish() {
    if (!title || !summary || !content || !imagePath) {
      alert("All fields are required, including an uploaded image.");
      return;
    }

    const res = await fetch("/api/articles", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        summary,
        content,
        category,
        imagePath,
      }),
    });

    if (!res.ok) {
      if (res.status === 401) {
        alert("Session expired. Please log in again.");
        window.location.href = "/admin/login";
        return;
      }
      alert("Failed to publish");
    } else {
      alert("Article published!");
      setTitle("");
      setSummary("");
      setContent("");
      setImagePath("");
      loadArticles();
      loadStats();
    }
  }

  async function handleDelete(id: number) {
    const confirmDelete = confirm(
      "Are you sure you want to delete this article?"
    );
    if (!confirmDelete) return;

    const res = await fetch(`/api/articles/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      if (res.status === 401) {
        alert("Session expired. Please log in again.");
        window.location.href = "/admin/login";
        return;
      }
      alert("Failed to delete");
    } else {
      loadArticles();
      loadStats();
    }
  }

  async function handleLogout() {
    const res = await fetch("/api/admin/logout", {
      method: "POST",
    });
    if (!res.ok) {
      alert("Failed to log out");
      return;
    }
    window.location.href = "/";
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const form = new FormData();
    form.append("file", file);

    setUploading(true);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        alert("Image upload failed");
        return;
      }

      const data = await res.json();
      setImagePath(data.url);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto py-10 space-y-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-slate-800 text-white px-4 py-2 rounded hover:bg-slate-900 text-sm"
        >
          Logout
        </button>
      </div>

      {/* 📊 SIMPLE ANALYTICS PANEL */}
      <section className="bg-white shadow rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold text-slate-700">
          Analytics Overview
        </h2>
        {!stats ? (
          <p className="text-slate-500 text-sm">Loading stats...</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="px-3 py-2 rounded bg-slate-100">
                <div className="text-slate-500">Total Articles</div>
                <div className="text-xl font-semibold">
                  {stats.totalArticles}
                </div>
              </div>
              <div className="px-3 py-2 rounded bg-slate-100">
                <div className="text-slate-500">Latest Article</div>
                <div className="font-medium">
                  {stats.latestTitle || "—"}
                </div>
                <div className="text-xs text-slate-500">
                  {stats.latestDate || ""}
                </div>
              </div>
            </div>

            {/* simple bar chart by category */}
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-slate-600 mb-2">
                Articles by category
              </h3>
              <div className="space-y-2">
                {stats.byCategory.map((row) => {
                  const max =
                    Math.max(
                      ...stats.byCategory.map((r) => r.count),
                      1
                    ) || 1;
                  const width = `${(row.count / max) * 100}%`;
                  return (
                    <div key={row.category}>
                      <div className="flex justify-between text-xs mb-1">
                        <span>{row.category}</span>
                        <span>{row.count}</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded">
                        <div
                          className="h-2 rounded bg-blue-600"
                          style={{ width }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </section>

      {/* CREATE NEW ARTICLE */}
      <section className="bg-white shadow rounded-lg p-6 space-y-6">
        <h2 className="text-xl font-semibold text-slate-700">
          Create New Article
        </h2>

        <input
          className="w-full border p-2 rounded"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className="w-full border p-2 rounded"
          placeholder="Summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />

        <textarea
          className="w-full border p-2 rounded h-32"
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        {/* 📁 MEDIA UPLOAD */}
        <div className="space-y-2">
          <label className="text-sm text-slate-700 font-medium">
            Article image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="block text-sm"
          />
          {uploading && (
            <p className="text-xs text-slate-500">Uploading image…</p>
          )}
          {imagePath && (
            <p className="text-xs text-slate-600">
              Uploaded: <span className="font-mono">{imagePath}</span>
            </p>
          )}
        </div>

        <select
          className="border p-2 rounded"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <button
          onClick={handlePublish}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Publish Article
        </button>
      </section>

      {/* EXISTING ARTICLES */}
      <section className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold text-slate-700 mb-4">
          Existing Articles
        </h2>

        {loading ? (
          <p className="text-slate-500">Loading...</p>
        ) : articles.length === 0 ? (
          <p className="text-slate-500">No articles found.</p>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2">Title</th>
                <th className="p-2">Category</th>
                <th className="p-2">Date</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {articles.map((a) => (
                <tr key={a.id} className="border-b hover:bg-slate-50">
                  <td className="p-2">{a.title}</td>
                  <td className="p-2">{a.category}</td>
                  <td className="p-2">
                    {new Date(a.createdAt).toLocaleDateString(undefined, {
                      day: "2-digit",
                      month: "short",
                    })}
                  </td>
                  <td className="p-2 text-right">
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
