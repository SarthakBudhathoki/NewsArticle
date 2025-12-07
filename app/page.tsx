import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";

/* Helpers */
function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function estimateReadingTime(text: string) {
  const words = text.trim().split(/\s+/).length || 0;
  return Math.max(1, Math.round(words / 200));
}

function formatDate(date: Date) {
  return date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const revalidate = 30;

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string; page?: string }>;
}) {
  const resolved = (await searchParams) || {};
  const activeCategory = resolved.category || "all";
  const currentPage = Math.max(1, parseInt(resolved.page || "1", 10) || 1);
  const pageSize = 9;

  /** ---------------------------
   *  WHERE CLAUSE
   * --------------------------- */
  const where =
    activeCategory === "all"
      ? {}
      : {
          category: activeCategory,
        };

  /** ---------------------------
   *  LOAD ARTICLES
   * --------------------------- */
  const [pageArticles, totalCount, allArticles] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
    }),

    prisma.article.count({ where }),

    prisma.article.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  /** ---------------------------
   *  FEATURED + TRENDING
   * --------------------------- */
  const featured = allArticles[0] || null;
  const trending = allArticles.slice(1, 4);

  // remove featured from page grid
  const articles = pageArticles
    .filter((a) => a.id !== featured?.id)
    .map((a, i) => ({
      ...a,
      number: (currentPage - 1) * pageSize + i + 1,
    }));

  /** ---------------------------
   *  CATEGORY GROUPING
   * --------------------------- */
  const grouped: Record<string, typeof allArticles> = {};
  for (const a of allArticles) {
    const cat = a.category || "Other";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(a);
  }

  return (
    <div className="space-y-12">
      {/* ---------------------- */}
      {/* FEATURED ARTICLE */}
      {/* ---------------------- */}
      {featured && (
        <section>
          <h2 className="text-sm font-semibold text-slate-600 mb-2">
            Featured Today
          </h2>

          <article className="post-card flex flex-col md:flex-row overflow-hidden">
            <div className="post-image-wrap md:w-1/2">
              <Link href={`/article/${featured.id}-${slugify(featured.title)}`}>
                <img
                  className="post-image"
                  src={featured.imagePath}
                  alt={featured.title}
                />
              </Link>
            </div>

            <div className="post-body md:w-1/2">
              <span className="post-category-pill">{featured.category}</span>

              <h2 className="post-title mt-2">
                <Link
                  href={`/article/${featured.id}-${slugify(featured.title)}`}
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  {featured.title}
                </Link>
              </h2>

              {featured.summary && (
                <p className="post-summary mt-1">{featured.summary}</p>
              )}

              <div className="post-footer mt-3">
                <span>{formatDate(featured.createdAt)}</span>
                <span>{estimateReadingTime(featured.content)} min read</span>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* ---------------------- */}
      {/* TRENDING */}
      {/* ---------------------- */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Trending Today</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {trending.map((t) => (
            <Link
              key={t.id}
              href={`/article/${t.id}-${slugify(t.title)}`}
              className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden"
            >
              <Image
                src={t.imagePath || "/placeholder.jpg"}
                alt={t.title}
                width={500}
                height={300}
                className="w-full h-40 object-cover"
                unoptimized
              />
              <div className="p-3">
                <h3 className="font-semibold text-sm">{t.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------------- */}
      {/* CATEGORY FILTER */}
      {/* ---------------------- */}
      <section className="flex gap-3 flex-wrap">
        <Link
          href="/"
          className={`chip ${activeCategory === "all" ? "chip-active" : ""}`}
        >
          All
        </Link>

        {["News", "Tech", "Lifestyle", "Opinion", "Sports"].map((cat) => (
          <Link
            key={cat}
            href={`/?category=${encodeURIComponent(cat)}`}
            className={`chip ${
              activeCategory === cat ? "chip-active" : ""
            }`}
          >
            {cat}
          </Link>
        ))}
      </section>

      {/* ---------------------- */}
      {/* LATEST ARTICLES */}
      {/* ---------------------- */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Latest Articles</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((post) => {
            const href = `/article/${post.id}-${slugify(post.title)}`;

            return (
              <article
                key={post.id}
                className="bg-white shadow rounded-lg overflow-hidden hover:shadow-lg transition"
              >
                <Link href={href}>
                  <Image
                    src={post.imagePath || "/placeholder.jpg"}
                    alt={post.title}
                    width={600}
                    height={400}
                    className="w-full h-48 object-cover"
                    unoptimized
                  />
                </Link>

                <div className="p-4">
                  <span className="text-xs text-blue-600 uppercase">
                    {post.category}
                  </span>

                  <h3 className="mt-1 font-semibold text-lg leading-tight">
                    <Link href={href}>{post.title}</Link>
                  </h3>

                  <p className="text-sm text-slate-600 mt-1">
                    {post.summary}
                  </p>

                  <div className="text-xs text-slate-500 mt-3 flex gap-3">
                    <span>#{post.number}</span>
                    <span>{estimateReadingTime(post.content)} min read</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------------------- */}
      {/* PAGINATION */}
      {/* ---------------------- */}
      {totalPages > 1 && (
        <section className="flex justify-center gap-2">
          {/* Prev */}
          {currentPage > 1 && (
            <Link
              href={`/?${
                activeCategory === "all"
                  ? `page=${currentPage - 1}`
                  : `category=${activeCategory}&page=${currentPage - 1}`
              }`}
              className="chip"
            >
              ← Prev
            </Link>
          )}

          {/* Page numbers */}
          {Array.from({ length: totalPages }).map((_, i) => {
            const page = i + 1;
            const href =
              activeCategory === "all"
                ? `/?page=${page}`
                : `/?category=${activeCategory}&page=${page}`;

            return (
              <Link
                key={page}
                href={href}
                className={`chip ${page === currentPage ? "chip-active" : ""}`}
              >
                {page}
              </Link>
            );
          })}

          {/* Next */}
          {currentPage < totalPages && (
            <Link
              href={`/?${
                activeCategory === "all"
                  ? `page=${currentPage + 1}`
                  : `category=${activeCategory}&page=${currentPage + 1}`
              }`}
              className="chip"
            >
              Next →
            </Link>
          )}
        </section>
      )}

      {/* ---------------------- */}
      {/* CATEGORY BLOCKS */}
      {/* ---------------------- */}
      <section className="space-y-10">
        {["News", "Tech", "Lifestyle", "Opinion", "Sports"].map((cat) => {
          const items = grouped[cat]?.slice(0, 3) || [];
          if (!items.length) return null;

          return (
            <div key={cat}>
              <h2 className="text-xl font-semibold mb-3">{cat}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {items.map((a) => (
                  <Link
                    key={a.id}
                    href={`/article/${a.id}-${slugify(a.title)}`}
                    className="bg-white shadow rounded-lg overflow-hidden hover:shadow-lg transition"
                  >
                    <Image
                      src={a.imagePath || "/placeholder.jpg"}
                      alt={a.title}
                      width={500}
                      height={300}
                      className="w-full h-40 object-cover"
                      unoptimized
                    />

                    <div className="p-3">
                      <h3 className="font-semibold text-sm">{a.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* ---------------------- */}
      {/* ARTICLE INDEX */}
      {/* ---------------------- */}
      <section className="mt-10 p-6 bg-slate-100 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-2">Article Index</h2>

        <p className="text-sm text-slate-600 mb-4">
          Quick view of everything published.
        </p>

        <div className="space-y-4">
          {Object.entries(grouped).map(([cat, items]) => (
            <div key={cat}>
              <h3 className="font-semibold text-slate-800">{cat}</h3>

              <ul className="list-disc ml-4 text-sm">
                {items.slice(0, 5).map((a) => (
                  <li key={a.id}>
                    <Link
                      href={`/article/${a.id}-${slugify(a.title)}`}
                      className="hover:underline"
                    >
                      {a.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
