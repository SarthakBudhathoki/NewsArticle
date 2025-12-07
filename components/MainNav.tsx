"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type SearchResult = {
  id: number;
  title: string;
  category: string;
  summary: string;
  createdAt: string;
  imagePath: string;
};

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function MainNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("All");


  /** Close panel on navigation change */
  useEffect(() => {
    setSearchOpen(false);
    setQuery("");
    setResults([]);
    setError(null);
  }, [pathname]);

  /** ESC key closes panel */
  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setSearchOpen(false);
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  /** Click outside to close */
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const panel = document.querySelector(".search-panel");
      const nav = document.querySelector(".main-nav");
      if (!panel || !nav) return;

      const target = e.target as Node;
      if (!panel.contains(target) && !nav.contains(target)) {
        setSearchOpen(false);
      }
    }

    if (searchOpen) {
      window.addEventListener("mousedown", handleOutside);
    }
    return () => window.removeEventListener("mousedown", handleOutside);
  }, [searchOpen]);

  /** Debounced search */
  useEffect(() => {
    if (!searchOpen) return;

    const q = query.trim().toLowerCase();
    if (q.length < 2) {
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const doSearch = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
  `/api/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent(selectedCategory)}`,
  { signal: controller.signal }
);


        if (!res.ok) {
          throw new Error(await res.text());
        }

        const data: SearchResult[] = await res.json();
        if (!cancelled) setResults(data);
      } catch (e: any) {
        if (cancelled || e.name === "AbortError") return;
        console.error(e);
        setError(e.message || "Search failed");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const id = setTimeout(doSearch, 250);
    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(id);
    };
  }, [query, searchOpen]);

  /** Highlight matches in title/summary */
  const highlight = (text: string) => {
    if (!query.trim()) return text;
    const q = query.trim().toLowerCase();
    return text.replace(
      new RegExp(q, "gi"),
      (m) => `<span class="search-highlight">${m}</span>`
    );
  };

  return (
    <>
      {/* HEADER NAV */}
      <nav className="main-nav">
        <Link
          href="/"
          className={`nav-link ${isHome ? "nav-link-active" : ""}`}
        >
          Home
        </Link>

        <button
          type="button"
          className="nav-search-btn"
          onClick={() => setSearchOpen((x) => !x)}
        >
          {searchOpen ? "Close" : "Search"}
        </button>
      </nav>

      {/* SEARCH PANEL */}
      <div className={`search-panel ${searchOpen ? "open" : ""}`}>
        <div className="search-panel-inner">

          {/* Search Input */}
          <input
  type="text"
  className="search-input"
  placeholder="Search articles..."
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  onKeyDown={(e) => {
    if (e.key === "Enter" && query.trim().length >= 2) {
      window.location.href = `/search?q=${encodeURIComponent(
        query.trim()
      )}&category=${encodeURIComponent(selectedCategory)}`;
    }
  }}
  autoFocus={searchOpen}
/>

          {/*category*/}
          <div className="search-category-row">
  {["All", "Politics", "Health", "UK", "World", "Tech", "Business"].map((cat) => (
    <button
      key={cat}
      type="button"
      onClick={() => setSelectedCategory(cat)}
      className={`search-cat-chip ${selectedCategory === cat ? "active" : ""}`}
    >
      {cat}
    </button>
  ))}
</div>
          {/* Status */}
          <div className="search-status-row">
            {loading && (
              <span className="small muted">Searching…</span>
            )}
            {!loading && query.trim().length >= 2 && results.length === 0 && !error && (
              <span className="small muted">
                No results for “{query.trim()}”.
              </span>
            )}
            {error && <span className="small error-text">{error}</span>}
            {query.trim().length < 2 && !loading && (
              <span className="small muted">
                Type at least 2 characters to search.
              </span>
            )}
          </div>

          {/* Results */}
          {results.length > 0 && (
            <div className="search-results-grid">
              {results.map((r) => {
                const href = `/article/${r.id}-${slugify(r.title)}`;

                return (
                  <Link
                    key={r.id}
                    href={href}
                    className="post-card search-result-card"
                  >
                    <div className="post-image-wrap">
                      <img
                        className="post-image"
                        src={r.imagePath}
                        alt={r.title}
                      />
                    </div>

                    <div className="post-body">
                      <h2
                        className="post-title"
                        dangerouslySetInnerHTML={{
                          __html: highlight(r.title),
                        }}
                      />

                      <p
                        className="post-summary"
                        dangerouslySetInnerHTML={{
                          __html: highlight(r.summary || ""),
                        }}
                      />

                      <div className="post-footer">
                        <span>{r.category}</span>
                        <span>
                          {new Date(r.createdAt).toLocaleDateString(undefined, {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
