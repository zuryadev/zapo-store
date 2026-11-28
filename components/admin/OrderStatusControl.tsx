"use client";

import { useState } from "react";
import { LoadingSpinner } from "../LoadingSpinner";

const statuses = ["placed", "packed", "shipped", "delivered", "cancelled"];

export function OrderStatusControl({ orderId, current }: { orderId: string; current: string }) {
  const [status, setStatus] = useState(current);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function save() {
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        setError("Could not update the status.");
        return;
      }
      setSaved(true);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-field">
      <label htmlFor="order-status">Fulfilment status</label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <select id="order-status" className="admin-select" value={status} onChange={(e) => { setStatus(e.target.value); setSaved(false); }}>
          {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button className="admin-btn admin-btn-primary" type="button" onClick={save} disabled={busy || status === current}>
          {busy ? (
            <>
              <LoadingSpinner />
              <span>Saving…</span>
            </>
          ) : (
            <span>Update</span>
          )}
        </button>
      </div>
      {error && <span style={{ color: "#991b1b", fontSize: 12 }}>{error}</span>}
      {saved && <span style={{ color: "#166534", fontSize: 12 }}>Status saved.</span>}
    </div>
  );
}
