import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { validEmail } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, string>;
  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const message = body.message?.trim() ?? "";

  if (!name || !validEmail(email) || message.length < 10) {
    return NextResponse.json({ error: "Add your name, a valid email and a message of at least 10 characters." }, { status: 400 });
  }

  const user = await getCurrentUser();
  await db.run(
    "INSERT INTO contacts (user_id, name, email, message, created_at) VALUES (?, ?, ?, ?, ?)",
    user?.id ?? null,
    name,
    email,
    message,
    new Date().toISOString(),
  );

  return NextResponse.json({ ok: true });
}
