import Link from "next/link";
import { formatINR } from "@/lib/catalog";
import { getAllOrders } from "@/lib/store";
import { StatusChip } from "@/components/admin/AdminBits";

export const dynamic = "force-dynamic";
export const metadata = { title: "Billing — Zapo admin" };

export default async function BillingPage() {
  const orders = await getAllOrders();
  const months = new Map<string, number>();
  for (const order of orders) {
    if (!order.payment_status.startsWith("paid")) continue;
    const month = order.created_at.slice(0, 7);
    months.set(month, (months.get(month) ?? 0) + order.total);
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2>Billing</h2>
          <p>Per-order billing records. Amounts reflect kit price × quantity.</p>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-head"><h3>Monthly billed totals</h3></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Month</th><th className="numeric">Billed amount</th></tr></thead>
            <tbody>
              {months.size === 0 ? (
                <tr><td colSpan={2}><div className="admin-empty">No billed orders yet.</div></td></tr>
              ) : (
                [...months.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([month, amount]) => (
                  <tr key={month}><td>{month}</td><td className="numeric">{formatINR(amount)}</td></tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: 18 }}>
        <div className="admin-card-head"><h3>All bills</h3></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Order</th><th>Date</th><th>Customer</th><th>Kit</th><th className="numeric">Amount</th><th>Payment</th><th /></tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={7}><div className="admin-empty"><strong>No bills yet</strong>Orders appear here as soon as they are placed.</div></td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.created_at.slice(0, 10)}</td>
                    <td>{order.user_name}<small>{order.user_email}</small></td>
                    <td>{order.product_name} × {order.quantity}</td>
                    <td className="numeric">{formatINR(order.total)}</td>
                    <td><StatusChip status={order.payment_status} /></td>
                    <td><Link className="admin-btn" style={{ minHeight: 30, padding: "0 10px" }} href={`/admin/orders/${order.id}`}>Invoice</Link></td>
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
