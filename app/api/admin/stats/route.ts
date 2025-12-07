import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const totalArticles = await prisma.article.count();

  const byCategoryRaw = await prisma.article.groupBy({
    by: ["category"],
    _count: { _all: true },
  });

  const latest = await prisma.article.findFirst({
    orderBy: { createdAt: "desc" },
  });

  const byCategory = byCategoryRaw.map((row) => ({
    category: row.category || "Uncategorized",
    count: row._count._all,
  }));

  return NextResponse.json({
    totalArticles,
    byCategory,
    latestTitle: latest?.title ?? null,
    latestDate: latest
      ? latest.createdAt.toISOString()
      : null,
  });
}
