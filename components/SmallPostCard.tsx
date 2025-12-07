import Link from "next/link";
import Image from "next/image";

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

type ArticleLike = {
  id: number;
  title: string;
  summary?: string | null;
  category: string;
  createdAt: string | Date;
  imagePath: string | null;
};

export function SmallPostCard({ article }: { article: ArticleLike }) {
  const href = `/article/${article.id}-${slugify(article.title)}`;
  const created =
    article.createdAt instanceof Date
      ? article.createdAt
      : new Date(article.createdAt);

  const src = article.imagePath || "/placeholder.jpg"; // fallback if null

  return (
    <Link href={href} className="post-card related-card">
      <div className="post-image-wrap">
        <Image
          src={src}
          alt={article.title}
          width={400}
          height={250}
          className="w-full h-32 object-cover"
          unoptimized
        />
      </div>

      <div className="post-body">
        <h2 className="post-title">{article.title}</h2>
        <p className="post-summary">{article.summary || ""}</p>

        <div className="post-footer">
          <span>{article.category}</span>
          <span>
            {created.toLocaleDateString(undefined, {
              day: "2-digit",
              month: "short",
            })}
          </span>
        </div>
      </div>
    </Link>
  );
}
