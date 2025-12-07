import { prisma } from "@/lib/prisma";
import Link from "next/link";

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default async function SearchPage(props: any) {
  const searchParams = await props.searchParams;

  const q = (searchParams?.q || "").trim().toLowerCase();
  const category = searchParams?.category || "All";
  const page = Number(searchParams?.page || 1);

  if (!q || q.length < 2) {
    return (
      <div>
        <h1 style={{ marginBottom: "0.5rem" }}>Search</h1>
        <p className="muted">Type at least 2 letters to search.</p>
      </div>
    );
  }

  const perPage = 12;
  const skip = (page - 1) * perPage;

  // Build search query
  const whereClause: any = {
    OR: [
      { title: { contains: q } },
      { summary: { contains: q } },
      { content: { contains: q } },
    ],
  };

  if (category !== "All") {
    whereClause.category = category;
  }

  const results = await prisma.article.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    skip,
    take: perPage,
  });

  const totalCount = await prisma.article.count({
    where: whereClause,
  });

  const totalPages = Math.ceil(totalCount / perPage);

  return (
    <div>
      <h1>Search results for “{q}”</h1>

      <p className="muted" style={{ marginBottom: "1rem" }}>
        {totalCount} results found
      </p>

      {/* CATEGORY FILTERS */}
      <div className="search-category-row" style={{ marginBottom: "1rem" }}>
        {["All", "Politics", "Health", "UK", "World", "Tech", "Business"].map(
          (cat) => (
            <Link
              key={cat}
              href={`/search?q=${encodeURIComponent(
                q
              )}&category=${encodeURIComponent(cat)}`}
              className={`search-cat-chip ${cat === category ? "active" : ""}`}
            >
              {cat}
            </Link>
          )
        )}
      </div>

      {/* RESULTS GRID */}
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
                <img className="post-image" src={r.imagePath} alt={r.title} />
              </div>

              <div className="post-body">
                <h2 className="post-title">{r.title}</h2>
                <p className="post-summary">{r.summary}</p>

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

      {/* PAGINATION */}
      <div className="pagination-row">
        {page > 1 && (
          <Link
            className="pagination-btn"
            href={`/search?q=${encodeURIComponent(
              q
            )}&category=${category}&page=${page - 1}`}
          >
            ← Previous
          </Link>
        )}

        {page < totalPages && (
          <Link
            className="pagination-btn"
            href={`/search?q=${encodeURIComponent(
              q
            )}&category=${category}&page=${page + 1}`}
          >
            Next →
          </Link>
        )}
      </div>
    </div>
  );
}
