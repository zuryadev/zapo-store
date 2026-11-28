import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { razorpayConfigured, createRazorpayOrder } from "@/lib/razorpay";
import { getProduct } from "@/lib/store";
import { validKeralaPincode } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await requireUser();
  const body = (await request.json().catch(() => ({}))) as {
    slug?: string;
    quantity?: number;
    address?: Record<string, string>;
  };

  const product = body.slug ? await getProduct(body.slug) : null;
  if (!product) {
    return NextResponse.json({ error: "That kit is no longer available." }, { status: 404 });
  }

  const quantity = Number(body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) {
    return NextResponse.json({ error: "Choose a quantity between 1 and 5." }, { status: 400 });
  }

  const address = body.address ?? {};
  const line1 = address.address_line1?.trim() ?? "";
  const city = address.city?.trim() ?? "";
  const district = address.district?.trim() ?? "";
  const pincode = address.pincode?.trim() ?? "";
  if (!line1 || !city || !district || !validKeralaPincode(pincode)) {
    return NextResponse.json({ error: "Complete your Kerala delivery address, including a valid PIN." }, { status: 400 });
  }

  const total = product.price * quantity;
  const now = new Date().toISOString();
  const id = `ZP${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;
  const fullAddress = [line1, address.address_line2?.trim() || "", city, district].filter(Boolean).join(", ");
  const provider = razorpayConfigured ? "razorpay" : "demo";

  await db.run(
    `INSERT INTO orders (id, user_id, user_name, user_email, phone, product_slug, product_name,
      quantity, unit_price, total, address, city, pincode, payment_provider, payment_status,
      payment_id, razorpay_order_id, status, created_at, paid_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id, user.id, user.name, user.email, user.phone, product.slug, product.name,
    quantity, product.price, total, fullAddress, city, pincode, provider,
    provider === "demo" ? "demo_paid" : "pending", null, null, "placed", now,
    provider === "demo" ? now : null,
  );

  // Keep the profile's delivery address current for the next order.
  await db.run(
    `UPDATE users SET address_line1 = ?, address_line2 = ?, city = ?, district = ?, pincode = ? WHERE id = ?`,
    line1,
    address.address_line2?.trim() || null,
    city,
    district,
    pincode,
    user.id,
  );

  if (provider === "demo") {
    return NextResponse.json({ mode: "demo", orderId: id });
  }

  try {
    const razorpayOrder = await createRazorpayOrder(total * 100, id, {
      order_id: id,
      customer: user.email,
      kit: product.slug,
    });
    await db.run("UPDATE orders SET razorpay_order_id = ? WHERE id = ?", razorpayOrder.id, id);
    return NextResponse.json({
      mode: "razorpay",
      orderId: id,
      keyId: process.env.RAZORPAY_KEY_ID?.trim(),
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
    });
  } catch (error) {
    await db.run("DELETE FROM orders WHERE id = ?", id);
    console.error(error);
    return NextResponse.json({ error: "Payment could not be started. Please try again shortly." }, { status: 502 });
  }
}
