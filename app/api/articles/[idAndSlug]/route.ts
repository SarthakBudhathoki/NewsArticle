import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

// DELETE /api/articles/:idOrSlug (in folder [idAndSlug])
export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ idAndSlug: string }> }
) {
  try {
    // ⬇️ THIS is the bit your error is complaining about: params is a Promise
    const { idAndSlug } = await context.params;

    // handle both "17" and "17-something" just in case
    const idPart = idAndSlug.split("-")[0];
    const idNum = Number.parseInt(idPart, 10);

    if (!Number.isFinite(idNum) || idNum <= 0) {
      return new NextResponse("Invalid id", { status: 400 });
    }

    // Find article in DB
    const existing = await prisma.article.findUnique({
      where: { id: idNum },
    });

    if (!existing) {
      return new NextResponse("Not found", { status: 404 });
    }

    // Delete from DB
    await prisma.article.delete({
      where: { id: idNum },
    });

    // Try to delete local image file if it’s one of ours
    if (existing.imagePath && existing.imagePath.startsWith("/uploads/")) {
      const imgPath = path.join(
        process.cwd(),
        "public",
        existing.imagePath.replace(/^\//, "")
      );
      try {
        if (fs.existsSync(imgPath)) {
          fs.unlinkSync(imgPath);
        }
      } catch (e) {
        console.warn("Failed to delete image file:", e);
      }
    }

    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("DELETE /api/articles/[idAndSlug] failed:", err);
    return new NextResponse("Failed to delete", { status: 500 });
  }
}
