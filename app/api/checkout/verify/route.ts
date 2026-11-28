import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { verifyRazorpaySignature } from "@/lib/razorpay";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await requireUser();
  const body = (await request.json().catch(() => ({}))) as Record<string, string>;
  const orderId = body.orderId ?? "";
  const paymentId = body.paymentId ?? "";
  const signature = body.signature ?? "";
  const razorpayOrderId = body.razorpayOrderId ?? "";

  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as
    | { user_id: number; razorpay_order_id: string | null; payment_status: string }
    | undefined;

  if (!order || order.user_id !== user.id || order.razorpay_order_id !== razorpayOrderId) {
    return NextResponse.json({ error: "Order could not be matched." }, { status: 400 });
  }
  if (order.payment_status === "paid") {
    return NextResponse.json({ ok: true });
  }
  if (!paymentId || !signature || !verifyRazorpaySignature(razorpayOrderId, paymentId, signature)) {
    return NextResponse.json({ error: "Payment signature did not verify." }, { status: 400 });
  }

  db.prepare(
    `UPDATE orders SET payment_status = 'paid', payment_id = ?, paid_at = ? WHERE id = ?`,
  ).run(paymentId, new Date().toISOString(), orderId);

  return NextResponse.json({ ok: true });
}
