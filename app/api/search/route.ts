import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    const category = (searchParams.get("category") || "").trim();

    if (q.length < 2) {
      return NextResponse.json([]);
    }

    const whereClause: any = {
      OR: [
        { title: { contains: q } },
        { summary: { contains: q } },
        { content: { contains: q } },
      ],
    };

    if (category && category !== "All") {
      whereClause.category = category;
    }

    const articles = await prisma.article.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const scored = articles
      .map((a) => {
        let score = 0;

        const t = a.title.toLowerCase();
        const s = (a.summary || "").toLowerCase();
        const c = (a.content || "").toLowerCase();

        if (t.includes(q)) score += 50;
        if (s.includes(q)) score += 20;
        if (c.includes(q)) score += 10;

        if (t.startsWith(q)) score += 30;

        return { ...a, score };
      })
      .filter((a) => a.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);

    return NextResponse.json(scored);
  } catch (err) {
    console.error("Search failed:", err);
    return new NextResponse("Search failed", { status: 500 });
  }
}
