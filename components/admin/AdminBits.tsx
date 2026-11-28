"use client";

import { Icon } from "@/components/Icons";

export function StatusChip({ status, kind = "payment" }: { status: string; kind?: "payment" | "order" }) {
  let tone = "";
  if (kind === "payment") {
    if (status.startsWith("paid")) tone = "success";
    else if (status === "pending") tone = "warn";
    else tone = "danger";
  } else if (status === "delivered") tone = "success";
  else if (status === "shipped") tone = "info";
  else if (status === "packed") tone = "warn";
  else if (status === "cancelled") tone = "danger";

  return <span className="admin-chip" data-tone={tone}>{status.replace("_", " ")}</span>;
}

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button className="admin-btn admin-btn-primary no-print" type="button" onClick={() => window.print()}>
      <Icon name="print" size={15} /> {label}
    </button>
  );
}
