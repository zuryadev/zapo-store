import Link from "next/link";
import { redirect } from "next/navigation";
import { formatINR } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { loginWithNext } from "@/lib/return-path";
import { getOrdersForUser } from "@/lib/store";
import { ProfileForm } from "@/components/ProfileForm";
import { Icon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile — Zapo Store" };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect(loginWithNext("/profile"));
  const orders = await getOrdersForUser(user.id);

  return (
    <div className="page">
      <div className="page-head" data-reveal="fade" data-title-tone="fuchsia">
        <h1>Your <span className="title-accent">profile</span></h1>
        <p>Keep your delivery details current before you order.</p>
      </div>

      <div className="stack">
        <div className="two-col">
          <ProfileForm user={user} />
          <div className="stack">
            <div className="glass panel" data-reveal="up">
              <h2 className="section-title">My <span className="title-accent">orders</span></h2>
              {orders.length === 0 ? (
                <div className="empty">
                  No orders yet. <Link href="/products" className="muted" style={{ textDecoration: "underline" }}>Browse kits</Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div className="order-line" key={order.id}>
                    <span>
                      <strong>{order.product_name}</strong>
                      <span className="muted" style={{ display: "block", fontSize: "0.72rem" }}>
                        {order.id} · {new Date(order.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </span>
                    <span style={{ textAlign: "right" }}>
                      <span className="status-pill" data-tone={order.payment_status.startsWith("paid") ? "success" : "warn"}>
                        {order.payment_status}
                      </span>
                      <span className="muted" style={{ display: "block", marginTop: 5 }}>{formatINR(order.total)}</span>
                    </span>
                  </div>
                ))
              )}
            </div>
            <form action="/api/auth/logout" method="post">
              <button className="btn btn-ghost" type="submit">
                <Icon name="logout" size={16} /> Log out
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
