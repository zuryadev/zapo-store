import { createHmac, timingSafeEqual } from "node:crypto";

const keyId = process.env.RAZORPAY_KEY_ID?.trim();
const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

export const razorpayConfigured = Boolean(keyId && keySecret);
export const publicKeyId = keyId ?? "";

type RazorpayOrder = { id: string; amount: number; currency: string };

export async function createRazorpayOrder(amountPaise: number, receipt: string, notes: Record<string, string>) {
  if (!razorpayConfigured) throw new Error("Razorpay keys are not configured");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Razorpay order failed: ${response.status} ${detail.slice(0, 300)}`);
  }
  return (await response.json()) as RazorpayOrder;
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string) {
  if (!keySecret) return false;
  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
