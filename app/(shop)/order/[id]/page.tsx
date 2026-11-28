import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { formatINR } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { loginWithNext } from "@/lib/return-path";
import { getOrder } from "@/lib/store";
import { Icon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order placed — Zapo Store" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(loginWithNext(`/order/${encodeURIComponent(id)}`));
  const order = await getOrder(id);
  if (!order || order.user_id !== user.id) notFound();

  const paid = order.payment_status.startsWith("paid");

  return (
    <div className="page">
      <div className="page-head">
        <h1>
          {paid ? <>Order <span className="title-accent">placed</span></> : <>Payment <span className="title-accent">pending</span></>}
        </h1>
        <p>Order {order.id}</p>
      </div>
      <div className="stack">
        <div className="glass panel">
          <div className="form-success" style={{ marginBottom: 20 }}>
            {order.payment_status === "demo_paid"
              ? "Demo payment recorded. No money was charged."
              : paid
                ? "Payment confirmed. Your kit is being prepared."
                : "Waiting for payment confirmation. Contact us if you already paid."}
          </div>
          <div className="info-row"><span>Kit</span><strong>{order.product_name} × {order.quantity}</strong></div>
          <div className="info-row"><span>Amount</span><strong className="price">{formatINR(order.total)}</strong></div>
          <div className="info-row"><span>Deliver to</span><strong style={{ textAlign: "right", maxWidth: "60%" }}>{order.address}</strong></div>
          <div className="info-row"><span>Contact</span><strong>{order.phone}</strong></div>
          <div className="info-row"><span>Payment</span><strong>{order.payment_provider} · {order.payment_status}</strong></div>
        </div>
        <div className="button-row">
          <Link href="/profile" className="btn btn-ghost">My orders <Icon name="chevron" size={15} /></Link>
          <Link href="/products" className="btn btn-primary">Browse more kits</Link>
        </div>
      </div>
    </div>
  );
}
