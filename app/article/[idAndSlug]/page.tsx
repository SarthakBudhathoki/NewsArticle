import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

/* ------------ helpers ------------ */

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function estimateReadingTime(text: string) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

/* ------------ page ------------ */

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ idAndSlug: string }>;
}) {
  // Next 16 in your setup gives params as a Promise
  const { idAndSlug } = await params;

  // Extract numeric ID from "123-some-title"
  const [idPart] = idAndSlug.split("-");
  const id = Number(idPart);

  if (!id || Number.isNaN(id)) {
    return (
      <div className="text-center py-20 text-xl">
        Invalid article ID.
      </div>
    );
  }

  /* ------------ main article ------------ */

  const article = await prisma.article.findUnique({
    where: { id },
  });

  if (!article) {
    return (
      <div className="text-center py-20 text-xl">
        Article not found.
      </div>
    );
  }

  const readingTime = estimateReadingTime(article.content);
  const heroSrc = article.imagePath || "/placeholder.jpg";

  /* ------------ all articles (for prev/next + pager) ------------ */

const latest20 = await prisma.article.findMany({
  orderBy: { createdAt: "desc" },
  take: 20,
  select: { id: true, title: true, category: true },
});
  const all = latest20;


    // Map article.id -> 1-based index for fast lookup in nav
  const indexMap = new Map<number, number>();
  all.forEach((a, i) => indexMap.set(a.id, i + 1));


  const index = all.findIndex((a) => a.id === article.id);
  const totalArticles = all.length;
  const currentNumber = index + 1; // 1-based position

  // Infinite prev/next
  const prev = all[(index - 1 + totalArticles) % totalArticles];
  const next = all[(index + 1) % totalArticles];

  const prevHref = `/article/${prev.id}-${slugify(prev.title)}`;
  const nextHref = `/article/${next.id}-${slugify(next.title)}`;
  const homeHref = `/`;

  // Build small paging window around current article
  // Up to 20 page chips, starting from the newest article
  const maxChips = Math.min(20, totalArticles);
  const pageSlice = all.slice(0, maxChips);


  /* ------------ category-aware mini pagination ------------ */

  const catArticles = all.filter((a) => a.category === article.category);
  const catIndex = catArticles.findIndex((a) => a.id === article.id);
  const catTotalPages = Math.max(1, Math.ceil(catArticles.length / 9));
  const catCurrentPage = Math.floor(catIndex / 9) + 1;

  /* ------------ related articles ------------ */

  const related = await prisma.article.findMany({
    where: {
      category: article.category,
      NOT: { id: article.id },
    },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  /* ------------ SEO JSON-LD ------------ */

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    image: heroSrc,
    datePublished: article.createdAt.toISOString(),
    articleSection: article.category,
    articleBody: article.content,
  };

  /* ------------ render ------------ */

  return (
    <article id="top" className="max-w-3xl mx-auto space-y-10 py-6 px-3">
      {/* schema.org */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* header */}
      <header className="space-y-3">
        <Link
          href={`/?category=${encodeURIComponent(article.category)}`}
          className="text-blue-600 text-xs uppercase tracking-wide font-semibold"
        >
          {article.category}
        </Link>

        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
          {article.title}
        </h1>

        <div className="text-sm text-slate-500 flex items-center gap-2">
          <span>
            {article.createdAt.toLocaleDateString(undefined, {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
          <span>•</span>
          <span>{readingTime} min read</span>
          <span>•</span>
          <span>
            Article {currentNumber} of {totalArticles}
          </span>
        </div>
      </header>

      {/* hero image */}
      <div className="w-full overflow-hidden rounded-lg bg-black">
        <Image
          src={heroSrc}
          alt={article.title}
          width={1200}
          height={800}
          className="w-full h-auto object-contain rounded-lg"
          unoptimized
        />
      </div>

      {/* body */}
      <div className="prose prose-slate max-w-none">
        {article.content.split("\n").map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {/* category mini pagination */}
      {catTotalPages > 1 && (
        <section className="mt-8 space-y-3">
          <h2 className="text-sm font-semibold text-slate-700">
            More in {article.category}
          </h2>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: catTotalPages }).map((_, i) => {
              const page = i + 1;
              const href = `/?category=${encodeURIComponent(
                article.category
              )}&page=${page}`;

              return (
                <Link
                  key={page}
                  href={href}
                  className={`chip ${
                    page === catCurrentPage ? "chip-active" : ""
                  }`}
                >
                  {page}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* related */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Related Articles</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {related.map((a) => (
              <Link
                key={a.id}
                href={`/article/${a.id}-${slugify(a.title)}`}
                className="bg-white shadow rounded-lg hover:shadow-lg transition overflow-hidden"
              >
                <Image
                  src={a.imagePath || "/placeholder.jpg"}
                  alt={a.title}
                  width={400}
                  height={240}
                  className="w-full h-32 object-cover"
                  unoptimized
                />
                <div className="p-3">
                  <h4 className="font-semibold text-sm">{a.title}</h4>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* scroll to top – anchor, no event handler */}
      <a
        href="#top"
        className="fixed bottom-24 right-6 bg-blue-600 text-white px-3 py-2 rounded-full shadow-lg hover:bg-blue-700 transition z-50"
      >
        ↑ Top
      </a>

            {/* sticky bottom nav with paging */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-3 flex items-center justify-between gap-2 z-50">
        {/* left: prev */}
        <div className="flex items-center gap-2 min-w-[80px]">
          <Link href={prevHref} className="chip">
            ← Prev
          </Link>
        </div>

        {/* center: numbered page chips */}
                <div className="flex items-center gap-1 overflow-x-auto max-w-full justify-center">
          {pageSlice.map((a) => {
            const globalIndex = indexMap.get(a.id) ?? 0;  // 🔁 changed
            const href = `/article/${a.id}-${slugify(a.title)}`;
            const isCurrent = a.id === article.id;

            return (
              <Link
                key={a.id}
                href={href}
                title={a.title}  // optional UX improvement
                className={`chip ${isCurrent ? "chip-active" : ""}`}
              >
                {globalIndex}
              </Link>
            );
          })}
        </div>


        {/* right: next */}
        <div className="flex items-center gap-2 min-w-[80px] justify-end">
          <Link href={nextHref} className="chip">
            Next →
          </Link>
        </div>
      </div>


      {/* keyboard nav */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            document.addEventListener("keydown", function (e) {
              if (e.key === "ArrowLeft") window.location.href = "${prevHref}";
              if (e.key === "ArrowRight") window.location.href = "${nextHref}";
            });
          `,
        }}
      />
    </article>
  );
}

