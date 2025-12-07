import { prisma } from "@/lib/prisma";

export default async function sitemap() {
  const articles = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
  });

  const baseUrl = "https://yourdomain.com";

  const articleUrls = articles.map((a) => ({
    url: `${baseUrl}/article/${a.id}-${a.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}`,
    lastModified: a.updatedAt ?? a.createdAt,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
    },
    ...articleUrls,
  ];
}
