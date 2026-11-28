import { NextResponse } from "next/server";
import { clearSessions } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  await clearSessions();
  return NextResponse.redirect(new URL("/login", request.url), { status: 303 });
}
