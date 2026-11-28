"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icons";

const items = [
  { href: "/admin", label: "Orders", icon: "box" as const },
  { href: "/admin/reports", label: "Sales report", icon: "chart" as const },
  { href: "/admin/billing", label: "Billing", icon: "receipt" as const },
  { href: "/admin/payments", label: "Payments", icon: "card" as const },
  { href: "/admin/print", label: "Dispatch print", icon: "print" as const },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="admin-nav" aria-label="Admin navigation">
      {items.map((item) => (
        <Link key={item.href} href={item.href} data-active={pathname === item.href}>
          <Icon name={item.icon} size={16} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
