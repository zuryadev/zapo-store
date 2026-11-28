import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const allowed = new Set(["placed", "packed", "shipped", "delivered", "cancelled"]);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { status?: string };
  if (!body.status || !allowed.has(body.status)) {
    return NextResponse.json({ error: "Unknown status." }, { status: 400 });
  }
  const result = db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(body.status, id);
  if (!result.changes) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
