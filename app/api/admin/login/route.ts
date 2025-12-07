import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createSessionToken,
  getAdminCookieName,
} from "@/lib/auth";

export const runtime = "nodejs";

// In-memory attempt tracking (per process)
// For your use case this is fine.
const attempts = new Map<
  string,
  { count: number; first: number }
>();
const WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 5;

function getClientKey(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    (req as any).ip ||
    "unknown";
  return ip;
}

export async function POST(req: NextRequest) {
  const key = getClientKey(req);
  const now = Date.now();

  // rate limit
  const record = attempts.get(key);
  if (record) {
    const age = now - record.first;
    if (age < WINDOW_MS && record.count >= MAX_ATTEMPTS) {
      return new NextResponse("Too many attempts. Try again later.", {
        status: 429,
      });
    }
    if (age >= WINDOW_MS) {
      attempts.set(key, { count: 0, first: now });
    }
  } else {
    attempts.set(key, { count: 0, first: now });
  }

  const formData = await req.formData();
  const password = formData.get("password") as string | null;

  const expected = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!expected || !secret) {
    return new NextResponse("Admin auth not configured", { status: 500 });
  }

  if (!password || password !== expected) {
    const rec = attempts.get(key)!;
    rec.count += 1;
    return new NextResponse("Invalid password", { status: 401 });
  }

  // reset attempts on success
  attempts.delete(key);

  const token = createSessionToken(secret);
  const cookieStore = await cookies();

  cookieStore.set(getAdminCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 4, // 4 hours
  });

  return NextResponse.json({ ok: true });
}
