import { formatINR } from "@/lib/catalog";
import { getOrdersByDate, localDateString } from "@/lib/store";
import { PrintButton, StatusChip } from "@/components/admin/AdminBits";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dispatch print — Zapo admin" };

export default async function PrintPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const params = await searchParams;
  const date = params.date?.trim() || localDateString();
  const orders = await getOrdersByDate(date);

  return (
    <>
      <div className="admin-page-head no-print">
        <div>
          <h2>Dispatch printout</h2>
          <p>Every order placed on the selected date, with packing address and phone.</p>
        </div>
        <PrintButton label="Print dispatch sheet" />
      </div>

      <div className="admin-card no-print">
        <form className="admin-toolbar" method="get">
          <div className="admin-field">
            <label htmlFor="dispatch-date">Order date</label>
            <input id="dispatch-date" className="admin-input" type="date" name="date" defaultValue={date} />
          </div>
          <button className="admin-btn admin-btn-primary" type="submit">Show orders</button>
          <span style={{ fontSize: 12, color: "#5d6b82" }}>{orders.length} order{orders.length === 1 ? "" : "s"} on this date</span>
        </form>
      </div>

      <div className="print-sheet" style={{ marginTop: 18 }}>
        <div className="print-sheet-head">
          <div>
            <h2>Zapo Store — Dispatch sheet</h2>
            <p>Orders placed on {date} · Alappuzha, Kerala</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <strong>{orders.length} parcels</strong>
            <p>zapolabs@gmail.com</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="admin-empty"><strong>No orders on {date}</strong>Choose another date above.</div>
        ) : (
          orders.map((order) => (
            <article className="dispatch-card" key={order.id}>
              <h3>{order.user_name} <span style={{ fontWeight: 400, color: "#5d6b82" }}>· {order.id}</span></h3>
              <div className="dispatch-meta">
                <div><span>Phone</span>{order.phone}</div>
                <div><span>Payment</span>{order.payment_status.replace("_", " ")} · {formatINR(order.total)}</div>
                <div><span>Placed</span>{new Date(order.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div>
              </div>
              <div><span style={{ color: "#5d6b82", fontSize: 10.5, textTransform: "uppercase" }}>Ship to</span><div>{order.address} · PIN {order.pincode}</div></div>
              <table className="dispatch-items">
                <tbody>
                  <tr><td>{order.product_name}</td><td>Qty {order.quantity}</td><td>{formatINR(order.unit_price)} each</td></tr>
                  <tr><td><strong>Total</strong></td><td /><td><strong>{formatINR(order.total)}</strong></td></tr>
                </tbody>
              </table>
              <div style={{ marginTop: 12 }}><StatusChip status={order.status} kind="order" /></div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
