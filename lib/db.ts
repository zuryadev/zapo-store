import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";
import { demoProducts } from "./catalog";

type QueryParams = unknown[];

type DbAdapter = {
  kind: "sqlite" | "postgres";
  dataDir?: string;
  get<T>(text: string, params: QueryParams): Promise<T | undefined>;
  all<T>(text: string, params: QueryParams): Promise<T[]>;
  run(text: string, params: QueryParams): Promise<void>;
};

type DbState = {
  adapter: DbAdapter;
  ready: Promise<void>;
};

const globalForDb = globalThis as typeof globalThis & { zapoDbState?: Promise<DbState> };

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toPostgresPlaceholders(text: string) {
  let index = 0;
  return text.replace(/\?/g, () => `$${++index}`);
}

function schemaStatements(kind: DbAdapter["kind"]) {
  const userId = kind === "postgres" ? "SERIAL PRIMARY KEY" : "INTEGER PRIMARY KEY AUTOINCREMENT";
  const email = kind === "postgres" ? "TEXT NOT NULL UNIQUE" : "TEXT NOT NULL UNIQUE COLLATE NOCASE";
  return [
    `CREATE TABLE IF NOT EXISTS users (
      id ${userId},
      email ${email},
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
    )`,
    `CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      subject_type TEXT NOT NULL,
      subject_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS orders (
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
    )`,
    `CREATE TABLE IF NOT EXISTS contacts (
      id ${userId},
      user_id INTEGER,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS products (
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
    )`,
    "CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at)",
    "CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)",
  ];
}

function createSqliteAdapter(): DbAdapter {
  const dataDir = process.env.VERCEL
    ? path.join(os.tmpdir(), "zapo-data")
    : path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const sqlite = new DatabaseSync(path.join(dataDir, "zapo.db"));
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA busy_timeout = 10000;");

  return {
    kind: "sqlite",
    dataDir,
    async get<T>(text: string, params: QueryParams) {
      return sqlite.prepare(text).get(...(params as never[])) as T | undefined;
    },
    async all<T>(text: string, params: QueryParams) {
      return sqlite.prepare(text).all(...(params as never[])) as T[];
    },
    async run(text: string, params: QueryParams) {
      sqlite.prepare(text).run(...(params as never[]));
    },
  };
}

function createPostgresAdapter(connectionString: string): DbAdapter {
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 1,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 10_000,
  });
  const query = (text: string, params: QueryParams) =>
    pool.query(toPostgresPlaceholders(text), params as never[]);

  return {
    kind: "postgres",
    async get<T>(text: string, params: QueryParams) {
      const result = await query(text, params);
      return result.rows[0] as T | undefined;
    },
    async all<T>(text: string, params: QueryParams) {
      const result = await query(text, params);
      return result.rows as T[];
    },
    async run(text: string, params: QueryParams) {
      await query(text, params);
    },
  };
}

async function initialize(adapter: DbAdapter) {
  const statements = schemaStatements(adapter.kind);
  const productSql =
    adapter.kind === "postgres"
      ? `INSERT INTO products
         (slug, name, tagline, description, price, image, featured, level, components, specs, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (slug) DO NOTHING`
      : `INSERT OR IGNORE INTO products
         (slug, name, tagline, description, price, image, featured, level, components, specs, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  for (let attempt = 1; attempt <= 8; attempt += 1) {
    try {
      for (const statement of statements) await adapter.run(statement, []);
      for (const product of demoProducts) {
        await adapter.run(productSql, [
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
        ]);
      }

      const adminCount = await adapter.get<{ count: number }>(
        "SELECT COUNT(*) AS count FROM admins",
        [],
      );
      if (Number(adminCount?.count ?? 0) === 0) {
        const adminId = process.env.ADMIN_ID?.trim() || "admin";
        const generated = !process.env.ADMIN_PASSWORD;
        const adminPassword = process.env.ADMIN_PASSWORD || randomBytes(12).toString("base64url");
        await adapter.run("INSERT INTO admins (id, password_hash, created_at) VALUES (?, ?, ?)", [
          adminId,
          hashPassword(adminPassword),
          new Date().toISOString(),
        ]);
        if (generated) {
          const notice = `Admin ID: ${adminId}\nAdmin password: ${adminPassword}\n`;
          if (adapter.dataDir) {
            fs.writeFileSync(path.join(adapter.dataDir, "admin-access.txt"), notice, "utf8");
          }
          console.info(`\n[Zapo Store] Admin credentials created.\n${notice}`);
        }
      }
      return;
    } catch (error) {
      if (attempt === 8) throw error;
      await delay(200 * attempt);
    }
  }
}

function createDbState(): DbState {
  const connectionString = process.env.DATABASE_URL?.trim();
  const adapter = connectionString ? createPostgresAdapter(connectionString) : createSqliteAdapter();
  return { adapter, ready: initialize(adapter) };
}

function getDbState() {
  if (!globalForDb.zapoDbState) {
    globalForDb.zapoDbState = Promise.resolve(createDbState()).catch((error) => {
      globalForDb.zapoDbState = undefined;
      throw error;
    });
  }
  return globalForDb.zapoDbState;
}

export const db = {
  async get<T = Record<string, unknown>>(text: string, ...params: QueryParams) {
    const state = await getDbState();
    await state.ready;
    return state.adapter.get<T>(text, params);
  },
  async all<T = Record<string, unknown>>(text: string, ...params: QueryParams) {
    const state = await getDbState();
    await state.ready;
    return state.adapter.all<T>(text, params);
  },
  async run(text: string, ...params: QueryParams) {
    const state = await getDbState();
    await state.ready;
    await state.adapter.run(text, params);
  },
};
