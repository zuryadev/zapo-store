import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { demoProducts } from "./catalog";

const dataDir = process.env.VERCEL
  ? path.join(os.tmpdir(), "zapo-data")
  : path.join(process.cwd(), "data");
fs.mkdirSync(dataDir, { recursive: true });

const globalForDb = globalThis as typeof globalThis & { zapoDb?: DatabaseSync };

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

function pause(ms: number) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function initialize(db: DatabaseSync) {
  db.exec("PRAGMA busy_timeout = 10000;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      username TEXT NOT NULL,
      phone TEXT NOT NULL,
      alt_phone TEXT,
      address_line1 TEXT,
      address_line2 TEXT,
      city TEXT,
      district TEXT,
      pincode TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      subject_type TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      phone TEXT NOT NULL,
      product_slug TEXT NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price INTEGER NOT NULL,
      total INTEGER NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      pincode TEXT NOT NULL,
      payment_provider TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      payment_id TEXT,
      razorpay_order_id TEXT,
      status TEXT NOT NULL DEFAULT 'placed',
      created_at TEXT NOT NULL,
      paid_at TEXT
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      image TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      level TEXT NOT NULL,
      components TEXT NOT NULL,
      specs TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  `);

  const seedProduct = db.prepare(`
    INSERT OR IGNORE INTO products
      (slug, name, tagline, description, price, image, featured, level, components, specs, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const product of demoProducts) {
    seedProduct.run(
      product.slug,
      product.name,
      product.tagline,
      product.description,
      product.price,
      product.image,
      product.featured ? 1 : 0,
      product.level,
      JSON.stringify(product.components),
      JSON.stringify(product.specs),
      product.sort_order,
    );
  }

  const adminCount = db.prepare("SELECT COUNT(*) AS count FROM admins").get() as { count: number };
  if (adminCount.count === 0) {
    const adminId = process.env.ADMIN_ID?.trim() || "admin";
    const generated = !process.env.ADMIN_PASSWORD;
    const adminPassword = process.env.ADMIN_PASSWORD || randomBytes(12).toString("base64url");
    db.prepare("INSERT INTO admins (id, password_hash, created_at) VALUES (?, ?, ?)").run(
      adminId,
      hashPassword(adminPassword),
      new Date().toISOString(),
    );
    if (generated) {
      const notice = `Admin ID: ${adminId}\nAdmin password: ${adminPassword}\n`;
      fs.writeFileSync(path.join(dataDir, "admin-access.txt"), notice, "utf8");
      console.info(`\n[Zapo Store] Admin credentials created. See data/admin-access.txt\n${notice}`);
    }
  }
}

function openDatabase() {
  const db = new DatabaseSync(path.join(dataDir, "zapo.db"));
  for (let attempt = 1; attempt <= 8; attempt += 1) {
    try {
      db.exec("PRAGMA journal_mode = WAL;");
      initialize(db);
      return db;
    } catch (error) {
      if (attempt === 8) throw error;
      pause(200 * attempt);
    }
  }
  return db;
}

export const db = globalForDb.zapoDb ?? openDatabase();
if (process.env.NODE_ENV !== "production") globalForDb.zapoDb = db;
