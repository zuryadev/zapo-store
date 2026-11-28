import { formatINR } from "@/lib/catalog";
import { getOrdersInRange, localDateString } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sales report — Zapo admin" };

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const today = localDateString();
  const from = params.from?.trim() || today.slice(0, 8) + "01";
  const to = params.to?.trim() || today;
  const orders = await getOrdersInRange(from, to);
  const paid = orders.filter((order) => order.payment_status.startsWith("paid"));
  const revenue = paid.reduce((sum, order) => sum + order.total, 0);
  const average = paid.length ? Math.round(revenue / paid.length) : 0;

  const byDay = new Map<string, { count: number; amount: number }>();
  for (const order of paid) {
    const day = order.created_at.slice(0, 10);
    const entry = byDay.get(day) ?? { count: 0, amount: 0 };
    entry.count += 1;
    entry.amount += order.total;
    byDay.set(day, entry);
  }
  const days = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b));
  const max = Math.max(1, ...days.map(([, value]) => value.amount));

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h2>Sales report</h2>
          <p>Based on orders recorded between the selected dates.</p>
        </div>
      </div>

      <div className="admin-card">
        <form className="admin-toolbar" method="get">
          <div className="admin-field">
            <label htmlFor="from">From</label>
            <input id="from" className="admin-input" type="date" name="from" defaultValue={from} />
          </div>
          <div className="admin-field">
            <label htmlFor="to">To</label>
            <input id="to" className="admin-input" type="date" name="to" defaultValue={to} />
          </div>
          <button className="admin-btn admin-btn-primary" type="submit">Run report</button>
        </form>
      </div>

      <div className="admin-grid" style={{ marginTop: 20 }}>
        <div className="admin-card admin-stat"><span>Orders in range</span><strong>{orders.length}</strong></div>
        <div className="admin-card admin-stat"><span>Paid orders</span><strong>{paid.length}</strong></div>
        <div className="admin-card admin-stat"><span>Paid revenue</span><strong>{formatINR(revenue)}</strong></div>
        <div className="admin-card admin-stat"><span>Average paid order</span><strong>{formatINR(average)}</strong></div>
      </div>

      <div className="admin-card">
        <div className="admin-card-head"><h3>Daily paid sales</h3></div>
        <div className="admin-card-body">
          {days.length === 0 ? (
            <div className="admin-empty"><strong>No paid orders in this range</strong>Adjust the dates or check the Orders page.</div>
          ) : (
            days.map(([day, value]) => (
              <div className="bar-row" key={day}>
                <span>{day.slice(5)}</span>
                <span className="bar-track"><span className="bar-fill" style={{ width: `${Math.max(4, (value.amount / max) * 100)}%` }} /></span>
                <span>{formatINR(value.amount)}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: 18 }}>
        <div className="admin-card-head"><h3>Day-wise breakdown</h3></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Date</th><th className="numeric">Paid orders</th><th className="numeric">Amount</th></tr></thead>
            <tbody>
              {days.length === 0 ? (
                <tr><td colSpan={3}><div className="admin-empty">No data for this range.</div></td></tr>
              ) : (
                days.map(([day, value]) => (
                  <tr key={day}><td>{day}</td><td className="numeric">{value.count}</td><td className="numeric">{formatINR(value.amount)}</td></tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
