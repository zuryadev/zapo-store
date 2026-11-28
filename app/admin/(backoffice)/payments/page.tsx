import { formatINR } from "@/lib/catalog";
import { getAllOrders } from "@/lib/store";
import { StatusChip } from "@/components/admin/AdminBits";
import { razorpayConfigured } from "@/lib/razorpay";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payments — Zapo admin" };

export default async function PaymentsPage() {
  const orders = await getAllOrders();
  const collected = orders.filter((o) => o.payment_status.startsWith("paid")).reduce((sum, o) => sum + o.total, 0);
  const pending = orders.filter((o) => o.payment_status === "pending");

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2>Payment details</h2>
          <p>Gateway references and payment state for every order.</p>
        </div>
      </div>

      {!razorpayConfigured && (
        <div className="admin-alert">
          Demo payment mode is active. No real money is collected until Razorpay keys are configured.
        </div>
      )}

      <div className="admin-grid">
        <div className="admin-card admin-stat"><span>Amount collected</span><strong>{formatINR(collected)}</strong></div>
        <div className="admin-card admin-stat"><span>Awaiting payment</span><strong>{pending.length}</strong></div>
        <div className="admin-card admin-stat"><span>Provider</span><strong style={{ fontSize: 16 }}>{razorpayConfigured ? "Razorpay" : "Demo"}</strong></div>
        <div className="admin-card admin-stat"><span>Payment records</span><strong>{orders.length}</strong></div>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Order</th><th>Provider</th><th>Payment ID</th><th>Gateway order ID</th><th className="numeric">Amount</th><th>Status</th><th>Paid at</th></tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={7}><div className="admin-empty"><strong>No payment records yet</strong>Payments show here when a shopper checks out.</div></td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}<small>{order.user_email}</small></td>
                    <td>{order.payment_provider}</td>
                    <td>{order.payment_id ?? "—"}</td>
                    <td>{order.razorpay_order_id ?? "—"}</td>
                    <td className="numeric">{formatINR(order.total)}</td>
                    <td><StatusChip status={order.payment_status} /></td>
                    <td>{order.paid_at ? order.paid_at.replace("T", " ").slice(0, 19) : "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
