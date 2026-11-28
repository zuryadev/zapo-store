import { db } from "./db";
import type { Order, Product } from "./types";

type ProductRow = Omit<Product, "components" | "specs" | "featured"> & {
  components: string;
  specs: string;
  featured: number;
};

function toProduct(row: ProductRow): Product {
  return {
    ...row,
    featured: Boolean(row.featured),
    components: JSON.parse(row.components) as string[],
    specs: JSON.parse(row.specs) as { label: string; value: string }[],
  };
}

export function getProducts(): Product[] {
  const rows = db
    .prepare("SELECT * FROM products ORDER BY sort_order ASC")
    .all() as ProductRow[];
  return rows.map(toProduct);
}

export function getProduct(slug: string): Product | null {
  const row = db.prepare("SELECT * FROM products WHERE slug = ?").get(slug) as
    | ProductRow
    | undefined;
  return row ? toProduct(row) : null;
}

export function getOrdersForUser(userId: number): Order[] {
  return db
    .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Order[];
}

export function getOrder(id: string): Order | null {
  return (db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Order | undefined) ?? null;
}

export function getAllOrders(): Order[] {
  return db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as Order[];
}

export function getOrdersByDate(date: string): Order[] {
  return db
    .prepare("SELECT * FROM orders WHERE substr(created_at, 1, 10) = ? ORDER BY created_at ASC")
    .all(date) as Order[];
}

export function getOrdersInRange(from: string, to: string): Order[] {
  return db
    .prepare(
      "SELECT * FROM orders WHERE substr(created_at, 1, 10) >= ? AND substr(created_at, 1, 10) <= ? ORDER BY created_at ASC",
    )
    .all(from, to) as Order[];
}

export function getOrderCounts() {
  const rows = db
    .prepare(
      `SELECT status, COUNT(*) AS count, COALESCE(SUM(total), 0) AS amount
       FROM orders GROUP BY status`,
    )
    .all() as { status: string; count: number; amount: number }[];
  return rows;
}

// Calendar-day strings are produced in the server's local timezone (Asia/Kolkata in deployment).
export function localDateString(date = new Date()) {
  const offset = 5.5 * 60 * 60 * 1000;
  return new Date(date.getTime() + offset).toISOString().slice(0, 10);
}
