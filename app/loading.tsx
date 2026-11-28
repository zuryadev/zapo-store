"use client";

import { usePathname } from "next/navigation";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export default function Loading() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <div className={`${isAdmin ? "admin" : "site"} route-loading`} role="status" aria-live="polite">
      <LoadingSpinner className="route-loading__spinner" />
      <span>{isAdmin ? "Loading workspace…" : "Loading Zapo Store…"}</span>
    </div>
  );
}
