import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const store = await cookies();
  const token = store.get("zapo_admin")?.value;
  if (token) {
    const { createHash } = await import("node:crypto");
    const hash = createHash("sha256").update(token).digest("hex");
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hash);
  }
  store.delete("zapo_admin");
  return NextResponse.redirect(new URL("/admin/login", request.url), { status: 303 });
}
