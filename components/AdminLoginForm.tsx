"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { LoadingSpinner } from "./LoadingSpinner";

export function AdminLoginForm() {
  const [form, setForm] = useState({ id: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Sign-in failed.");
        return;
      }
      window.location.href = "/admin";
    } catch {
      setError("Network error. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <form className="admin-login-card" onSubmit={submit}>
        <div className="admin-logo-mark"><BrandLogo size={48} alt="Zapo Store logo" /></div>
        <h1>Admin sign in</h1>
        <p>Back-office access uses separate credentials.</p>
        <div className="admin-field">
          <label htmlFor="admin-id">Admin ID</label>
          <input id="admin-id" className="admin-input" required value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} autoComplete="username" />
        </div>
        <div className="admin-field">
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" className="admin-input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
        </div>
        {error && <div className="admin-error" role="alert">{error}</div>}
        <button className="admin-btn admin-btn-primary" type="submit" disabled={busy}>
          {busy ? (
            <>
              <LoadingSpinner />
              <span>Signing in…</span>
            </>
          ) : (
            <span>Sign in</span>
          )}
        </button>
        <p style={{ margin: "18px 0 0", fontSize: 12 }}>
          <Link href="/login" style={{ color: "#4338ca" }}>Back to store sign in</Link>
        </p>
      </form>
    </div>
  );
}
