import { NextResponse } from "next/server";
import { startUserSession } from "@/lib/auth";
import { db, hashPassword } from "@/lib/db";
import { validEmail, validIndianPhone } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, string>;
  const name = body.name?.trim() ?? "";
  const username = body.username?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const phone = body.phone?.replace(/[\s-]/g, "") ?? "";
  const password = body.password ?? "";

  if (!name || username.length < 3) {
    return NextResponse.json({ error: "Enter your name and a username of at least 3 characters." }, { status: 400 });
  }
  if (!validEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!validIndianPhone(phone)) {
    return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const existing = await db.get<{ id: number }>("SELECT id FROM users WHERE email = ?", email);
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists. Sign in instead." }, { status: 409 });
  }

  const created = await db.get<{ id: number }>(
    `INSERT INTO users (email, password_hash, name, username, phone, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     RETURNING id`,
    email,
    hashPassword(password),
    name,
    username,
    phone,
    new Date().toISOString(),
  );

  await startUserSession(Number(created?.id));
  return NextResponse.json({ ok: true });
}
