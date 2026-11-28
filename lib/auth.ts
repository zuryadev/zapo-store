import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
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

type SessionPayload = {
  t: "user" | "admin";
  s: string;
  e: number;
};

function signToken(payload: SessionPayload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", process.env.SESSION_SECRET ?? "").update(body).digest("base64url");
  return `${body}.${signature}`;
}

function readSignedToken(token: string): SessionPayload | null {
  const [body, signature, ...rest] = token.split(".");
  const secret = process.env.SESSION_SECRET;
  if (!body || !signature || rest.length || !secret) return null;
  const expected = createHmac("sha256", secret).update(body).digest();
  const actual = Buffer.from(signature, "base64url");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<SessionPayload>;
    if ((payload.t !== "user" && payload.t !== "admin") || typeof payload.s !== "string" || typeof payload.e !== "number") return null;
    if (payload.e <= Date.now()) return null;
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

async function startSession(subjectType: "user" | "admin", subjectId: string) {
  const now = new Date();
  const expiresAt = now.getTime() + SESSION_MS;
  let token: string;
  if (process.env.SESSION_SECRET) {
    token = signToken({ t: subjectType, s: subjectId, e: expiresAt });
  } else {
    token = randomBytes(32).toString("base64url");
    await db.run(
      "INSERT INTO sessions (token_hash, subject_type, subject_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
      hashToken(token),
      subjectType,
      subjectId,
      now.toISOString(),
      new Date(expiresAt).toISOString(),
    );
  }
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
  const signed = readSignedToken(token);
  if (signed) return signed.t === subjectType ? signed.s : null;
  const session = await db.get<{ subject_id: string }>(
    "SELECT subject_id FROM sessions WHERE token_hash = ? AND subject_type = ? AND expires_at > ?",
    hashToken(token),
    subjectType,
    new Date().toISOString(),
  );
  return session?.subject_id ?? null;
}

export async function getCurrentUser(): Promise<User | null> {
  const id = await readSession("user");
  if (!id) return null;
  const userId = Number(id);
  if (!Number.isInteger(userId)) return null;
  const row = await db.get<User>("SELECT * FROM users WHERE id = ?", userId);
  return row ? { ...row } : null;
}

export async function getCurrentAdmin() {
  const id = await readSession("admin");
  if (!id) return null;
  return (await db.get<{ id: string }>("SELECT id FROM admins WHERE id = ?", id)) ?? null;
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
  if (userToken) await db.run("DELETE FROM sessions WHERE token_hash = ?", hashToken(userToken));
  if (adminToken) await db.run("DELETE FROM sessions WHERE token_hash = ?", hashToken(adminToken));
  store.delete(USER_COOKIE);
  store.delete(ADMIN_COOKIE);
}
