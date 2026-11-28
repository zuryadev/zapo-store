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

export async function getProducts(): Promise<Product[]> {
  const rows = await db.all<ProductRow>("SELECT * FROM products ORDER BY sort_order ASC");
  return rows.map(toProduct);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const row = await db.get<ProductRow>("SELECT * FROM products WHERE slug = ?", slug);
  return row ? toProduct(row) : null;
}

export async function getOrdersForUser(userId: number): Promise<Order[]> {
  return db.all<Order>("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", userId);
}

export async function getOrder(id: string): Promise<Order | null> {
  return (await db.get<Order>("SELECT * FROM orders WHERE id = ?", id)) ?? null;
}

export async function getAllOrders(): Promise<Order[]> {
  return db.all<Order>("SELECT * FROM orders ORDER BY created_at DESC");
}

export async function getOrdersByDate(date: string): Promise<Order[]> {
  return db.all<Order>(
    "SELECT * FROM orders WHERE substr(created_at, 1, 10) = ? ORDER BY created_at ASC",
    date,
  );
}

export async function getOrdersInRange(from: string, to: string): Promise<Order[]> {
  return db.all<Order>(
    "SELECT * FROM orders WHERE substr(created_at, 1, 10) >= ? AND substr(created_at, 1, 10) <= ? ORDER BY created_at ASC",
    from,
    to,
  );
}

export async function getOrderCounts() {
  const rows = await db.all<{ status: string; count: number; amount: number }>(
    `SELECT status, COUNT(*) AS count, COALESCE(SUM(total), 0) AS amount
     FROM orders GROUP BY status`,
  );
  return rows.map((row) => ({
    status: row.status,
    count: Number(row.count),
    amount: Number(row.amount),
  }));
}

// Calendar-day strings are produced in the server's local timezone (Asia/Kolkata in deployment).
export function localDateString(date = new Date()) {
  const offset = 5.5 * 60 * 60 * 1000;
  return new Date(date.getTime() + offset).toISOString().slice(0, 10);
}
