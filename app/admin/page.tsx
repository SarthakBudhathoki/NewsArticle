import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  validateSessionToken,
  getAdminCookieName,
} from "@/lib/auth";
import AdminPageClient from "./AdminPageClient";

export const runtime = "nodejs"; // allow crypto

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminCookieName())?.value;

  const secret = process.env.ADMIN_SESSION_SECRET!;
  const valid = token && validateSessionToken(token, secret);

  if (!valid) {
    redirect("/admin/login");
  }

  return <AdminPageClient />;
}
