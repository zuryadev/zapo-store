import { NextResponse } from "next/server";
import { startAdminSession, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, string>;
  const id = body.id?.trim() ?? "";
  const password = body.password ?? "";

  const admin = db
    .prepare("SELECT id, password_hash FROM admins WHERE id = ?")
    .get(id) as { id: string; password_hash: string } | undefined;

  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return NextResponse.json({ error: "Admin ID or password is incorrect." }, { status: 401 });
  }

  await startAdminSession(admin.id);
  return NextResponse.json({ ok: true });
}
