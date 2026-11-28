import Link from "next/link";
import { formatINR } from "@/lib/catalog";
import { getAllOrders, getOrdersByDate, localDateString } from "@/lib/store";
import { StatusChip } from "@/components/admin/AdminBits";
import { Icon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders — Zapo admin" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const params = await searchParams;
  const date = params.date?.trim() || "";
  const orders = date ? await getOrdersByDate(date) : await getAllOrders();
  const paid = orders.filter((order) => order.payment_status.startsWith("paid"));
  const pending = orders.filter((order) => order.payment_status === "pending");
  const revenue = paid.reduce((sum, order) => sum + order.total, 0);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2>Orders</h2>
          <p>{date ? `Placed on ${date}` : "All recorded orders"}</p>
        </div>
        <Link className="admin-btn" href={`/admin/print?date=${date || localDateString()}`}>
          <Icon name="print" size={15} /> Dispatch sheet
        </Link>
      </div>

      <div className="admin-grid">
        <div className="admin-card admin-stat"><span>Orders shown</span><strong>{orders.length}</strong></div>
        <div className="admin-card admin-stat"><span>Paid total</span><strong>{formatINR(revenue)}</strong></div>
        <div className="admin-card admin-stat"><span>Pending payments</span><strong>{pending.length}</strong></div>
        <div className="admin-card admin-stat"><span>Paid orders</span><strong>{paid.length}</strong></div>
      </div>

      <div className="admin-card">
        <form className="admin-toolbar" method="get" action="/admin">
          <div className="admin-field">
            <label htmlFor="order-date">Filter by date</label>
            <input id="order-date" className="admin-input" type="date" name="date" defaultValue={date} />
          </div>
          <button className="admin-btn admin-btn-primary" type="submit">Apply</button>
          <Link className="admin-btn" href="/admin">All orders</Link>
        </form>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Kit</th>
                <th className="numeric">Qty</th>
                <th className="numeric">Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={9}><div className="admin-empty"><strong>No orders here</strong>Try another date or wait for the first order to arrive.</div></td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}<small>{new Date(order.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small></td>
                    <td>{order.user_name}<small>{order.user_email}</small></td>
                    <td>{order.phone}</td>
                    <td>{order.product_name}</td>
                    <td className="numeric">{order.quantity}</td>
                    <td className="numeric">{formatINR(order.total)}</td>
                    <td><StatusChip status={order.payment_status} /></td>
                    <td><StatusChip status={order.status} kind="order" /></td>
                    <td><Link href={`/admin/orders/${order.id}`} className="admin-btn" style={{ minHeight: 30, padding: "0 10px" }}>Open</Link></td>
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
