import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file") as File | null;

  if (!file || typeof file === "string") {
    return new NextResponse("No file uploaded", { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });

  const ext = path.extname(file.name) || ".jpg";
  const filename =
    Date.now().toString() +
    "-" +
    Math.random().toString(16).slice(2) +
    ext;

  const filepath = path.join(uploadDir, filename);
  fs.writeFileSync(filepath, buffer);

  const urlPath = `/uploads/${filename}`;

  return NextResponse.json({ url: urlPath });
}
