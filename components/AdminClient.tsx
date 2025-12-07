"use client";

import { useEffect, useState } from "react";

type Article = {
  id: number;
  title: string;
  category: string;
  summary: string | null;
  content: string;
  imagePath: string;
  createdAt: string;
  number: number;
};

function formatDateShort(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
  });
}

export default function AdminClient() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadArticles() {
    setLoading(true);
    try {
      const res = await fetch("/api/articles");
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to load articles.");
      }
      const data = await res.json();
      setArticles(data);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to load articles.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadArticles();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to create article");
      }
      form.reset();
      await loadArticles();
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to create article.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmDelete = window.confirm(
      "Delete this article permanently?"
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to delete");
      }

      await loadArticles();
    } catch (e: any) {
      console.error(e);
      alert(e.message || "Failed to delete article.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  return (
    <section className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.6rem",
        }}
      >
        <h2>Admin Panel</h2>
        <button
          className="btn-ghost"
          style={{ fontSize: "0.8rem" }}
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      <p className="muted small">Create and manage articles.</p>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        {/* grid only wraps the two columns */}
        <div className="form-grid">
          <div className="form-col">
            <label className="field-label" htmlFor="title">
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              className="field-input"
              required
              maxLength={120}
              placeholder="Short, clear headline"
            />

            <label className="field-label" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              name="category"
              className="field-input"
              required
            >
              <option value="">Select category</option>
              <option value="News">News</option>
              <option value="Tech">Tech</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="Opinion">Opinion</option>
              <option value="Sports">Sports</option>
            </select>

            <label className="field-label" htmlFor="summary">
              Short Summary
            </label>
            <textarea
              id="summary"
              name="summary"
              className="field-input"
              rows={3}
              maxLength={260}
              placeholder="One or two lines summarising the article"
            />
          </div>

          <div className="form-col">
            <label className="field-label" htmlFor="image">
              Cover Image
            </label>
            <input
              id="image"
              name="image"
              type="file"
              accept="image/*"
              className="field-input"
              required
            />
            <p className="muted small">
              One image per article. Keep it under ~1MB for speed.
            </p>

            <label className="field-label" htmlFor="content">
              Full Content
            </label>
            <textarea
              id="content"
              name="content"
              className="field-input"
              rows={8}
              placeholder="Write the full article here..."
              required
            />
          </div>
        </div>

        {/* actions row below the grid */}
        <div className="form-actions">
          <button
            type="submit"
            className="btn-primary"
            disabled={submitting}
          >
            {submitting ? "Publishing..." : "Publish Article"}
          </button>
        </div>

        {error && <p className="error-text">{error}</p>}
      </form>

      <hr className="divider" style={{ margin: "1rem 0" }} />

      <h3>Existing Articles</h3>
      <p className="muted small">Newest at the top.</p>

      {loading ? (
        <p className="muted small">Loading...</p>
      ) : (
        <ul className="admin-post-list">
          {articles.length === 0 && (
            <li className="muted small">No articles yet.</li>
          )}
          {articles.map((a) => (
            <li className="admin-post-item" key={a.id}>
              <div className="admin-post-main">
                <span className="admin-post-title">
                  #{a.number} – {a.title}
                </span>
                <span className="admin-post-meta">
                  {a.category} • {formatDateShort(a.createdAt)}
                </span>
              </div>
              <button
                className="btn-ghost"
                style={{ fontSize: "0.7rem" }}
                onClick={() => handleDelete(a.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
