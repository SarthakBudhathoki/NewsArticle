import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

// GET /api/articles  → list all articles with numbers (newest = 1)
export async function GET() {
  try {
    const articles = await prisma.article.findMany({
      orderBy: { createdAt: "desc" },
    });

    const withNumbers = articles.map((a, index) => ({
      ...a,
      number: index + 1,
    }));

    return NextResponse.json(withNumbers);
  } catch (err) {
    console.error("GET /api/articles failed:", err);
    return new NextResponse("Failed to fetch articles", { status: 500 });
  }
}

// POST /api/articles  → create a new article
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const title = formData.get("title") as string | null;
    const category = formData.get("category") as string | null;
    const summary = formData.get("summary") as string | null;
    const content = formData.get("content") as string | null;
    const imageFile = formData.get("image") as unknown as File | null;

    if (!title || !category || !content) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    if (!imageFile) {
      return new NextResponse("Image is required", { status: 400 });
    }

    // Save image to public/uploads
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const fileExt = path.extname(imageFile.name || "") || ".jpg";
    const baseName =
      path.basename(imageFile.name || "image", fileExt).replace(/\s+/g, "-") ||
      "image";
    const fileName = `${Date.now()}-${baseName}${fileExt}`;
    const filePath = path.join(uploadsDir, fileName);

    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(filePath, buffer);

    const imagePath = `/uploads/${fileName}`;

    const created = await prisma.article.create({
      data: {
        title,
        category,
        summary: summary || "",
        content,
        imagePath,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/articles failed:", err);
    return new NextResponse(
      err?.message || "Failed to create article",
      { status: 500 }
    );
  }
}
