import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import type { User } from "./types";

const USER_COOKIE = "zapo_session";
const ADMIN_COOKIE = "zapo_admin";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export function verifyPassword(password: string, stored: string) {
  const [salt, hex] = stored.split(":");
  if (!salt || !hex) return false;
  const expected = Buffer.from(hex, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function startSession(subjectType: "user" | "admin", subjectId: string) {
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  db.prepare(
    "INSERT INTO sessions (token_hash, subject_type, subject_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
  ).run(
    hashToken(token),
    subjectType,
    subjectId,
    now.toISOString(),
    new Date(now.getTime() + SESSION_MS).toISOString(),
  );
  const store = await cookies();
  store.set(subjectType === "user" ? USER_COOKIE : ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MS / 1000,
  });
}

export async function startUserSession(userId: number) {
  await startSession("user", String(userId));
}

export async function startAdminSession(adminId: string) {
  await startSession("admin", adminId);
}

async function readSession(subjectType: "user" | "admin") {
  const store = await cookies();
  const token = store.get(subjectType === "user" ? USER_COOKIE : ADMIN_COOKIE)?.value;
  if (!token) return null;
  const session = db
    .prepare(
      "SELECT subject_id FROM sessions WHERE token_hash = ? AND subject_type = ? AND expires_at > ?",
    )
    .get(hashToken(token), subjectType, new Date().toISOString()) as { subject_id: string } | undefined;
  return session?.subject_id ?? null;
}

export async function getCurrentUser(): Promise<User | null> {
  const id = await readSession("user");
  if (!id) return null;
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;
  return row ? { ...row } : null;
}

export async function getCurrentAdmin() {
  const id = await readSession("admin");
  if (!id) return null;
  return (
    (db.prepare("SELECT id FROM admins WHERE id = ?").get(id) as { id: string } | undefined) ?? null
  );
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function clearSessions() {
  const store = await cookies();
  const userToken = store.get(USER_COOKIE)?.value;
  const adminToken = store.get(ADMIN_COOKIE)?.value;
  const remove = db.prepare("DELETE FROM sessions WHERE token_hash = ?");
  if (userToken) remove.run(hashToken(userToken));
  if (adminToken) remove.run(hashToken(adminToken));
  store.delete(USER_COOKIE);
  store.delete(ADMIN_COOKIE);
}
