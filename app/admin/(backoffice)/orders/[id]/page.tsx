import Link from "next/link";
import { notFound } from "next/navigation";
import { formatINR } from "@/lib/catalog";
import { getOrder } from "@/lib/store";
import { PrintButton, StatusChip } from "@/components/admin/AdminBits";
import { OrderStatusControl } from "@/components/admin/OrderStatusControl";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order detail — Zapo admin" };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <>
      <div className="no-print">
        <Link href="/admin" className="admin-back-link">← Back to orders</Link>
      </div>
      <div className="admin-page-head">
        <div>
          <h2>{order.id}</h2>
          <p>Placed {new Date(order.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <StatusChip status={order.status} kind="order" />
          <PrintButton label="Print invoice" />
        </div>
      </div>

      <div className="print-sheet" style={{ padding: 24, border: "1px solid #dfe4ec", borderRadius: 10 }}>
        <div className="print-sheet-head">
          <div>
            <h2>Zapo Store</h2>
            <p>Alappuzha, Kerala · zapolabs@gmail.com</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <strong>Invoice {order.id}</strong>
            <p>{order.created_at.slice(0, 10)}</p>
          </div>
        </div>

        <dl className="admin-def-list">
          <div><dt>Customer</dt><dd>{order.user_name}</dd></div>
          <div><dt>Phone</dt><dd>{order.phone}</dd></div>
          <div><dt>Email</dt><dd>{order.user_email}</dd></div>
          <div><dt>Pincode</dt><dd>{order.pincode}</dd></div>
          <div style={{ gridColumn: "1 / -1" }}><dt>Delivery address</dt><dd>{order.address}</dd></div>
          <div><dt>Payment provider</dt><dd>{order.payment_provider}</dd></div>
          <div><dt>Payment status</dt><dd>{order.payment_status.replace("_", " ")}</dd></div>
          <div><dt>Payment ID</dt><dd>{order.payment_id ?? "—"}</dd></div>
          <div><dt>Gateway order ID</dt><dd>{order.razorpay_order_id ?? "—"}</dd></div>
        </dl>

        <table className="admin-table" style={{ marginTop: 20 }}>
          <thead><tr><th>Kit</th><th className="numeric">Qty</th><th className="numeric">Unit price</th><th className="numeric">Amount</th></tr></thead>
          <tbody>
            <tr><td>{order.product_name}</td><td className="numeric">{order.quantity}</td><td className="numeric">{formatINR(order.unit_price)}</td><td className="numeric">{formatINR(order.total)}</td></tr>
            <tr><td colSpan={3}><strong>Total</strong></td><td className="numeric"><strong>{formatINR(order.total)}</strong></td></tr>
          </tbody>
        </table>
      </div>

      <div className="admin-card no-print" style={{ marginTop: 18 }}>
        <div className="admin-card-body">
          <OrderStatusControl orderId={order.id} current={order.status} />
        </div>
      </div>
    </>
  );
}
