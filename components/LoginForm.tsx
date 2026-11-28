"use client";

import { useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { Icon } from "./Icons";
import { LoadingSpinner } from "./LoadingSpinner";
import { safeReturnPath } from "@/lib/return-path";

type Mode = "signin" | "signup";

export function LoginForm({ next = "/" }: { next?: string }) {
  const returnTo = safeReturnPath(next);
  const checkoutIntent = returnTo.startsWith("/checkout/");
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
  });

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/auth/${mode === "signin" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not continue. Please try again.");
        return;
      }
      window.location.href = returnTo;
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card glass">
        <BrandLogo className="brand-emblem" alt="Zapo Store logo" size={64} />
        <h1>
          {mode === "signin" ? <>Welcome <span className="title-accent">back</span></> : <>Create your <span className="title-accent">account</span></>}
        </h1>
        <p>
          {mode === "signin"
            ? checkoutIntent
              ? "Sign in to continue to checkout."
              : "Browse freely. Sign in when you're ready to place an order."
            : checkoutIntent
              ? "Create an account to continue to checkout."
              : "One account for checkout, profile and delivery details."}
        </p>

        <div className="auth-toggle" role="tablist" aria-label="Account access">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            data-active={mode === "signin"}
            onClick={() => { setMode("signin"); setError(""); }}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            data-active={mode === "signup"}
            onClick={() => { setMode("signup"); setError(""); }}
          >
            Create account
          </button>
        </div>

        <form onSubmit={submit} className="form-grid">
          {mode === "signup" && (
            <>
              <div className="field full">
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" className="input" required value={form.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" />
              </div>
              <div className="field full">
                <label className="label" htmlFor="username">Username</label>
                <input id="username" className="input" required minLength={3} value={form.username} onChange={(e) => update("username", e.target.value)} autoComplete="username" />
              </div>
              <div className="field full">
                <label className="label" htmlFor="phone">Phone number</label>
                <input id="phone" className="input" required inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10-digit Indian mobile number" value={form.phone} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" />
                <span className="hint">Used for delivery calls. This cannot be changed later.</span>
              </div>
            </>
          )}

          <div className="field full">
            <label className="label" htmlFor="email">Email address</label>
            <input id="email" className="input" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" />
            <span className="hint">Used to sign in. This cannot be changed later.</span>
          </div>
          <div className="field full">
            <label className="label" htmlFor="password">Password</label>
            <input id="password" className="input" type="password" required minLength={8} value={form.password} onChange={(e) => update("password", e.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} />
            {mode === "signup" && <span className="hint">At least 8 characters.</span>}
          </div>

          {error && <div className="form-error full" role="alert">{error}</div>}

          <div className="field full">
            <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
              {busy ? (
                <>
                  <LoadingSpinner />
                  <span>Please wait…</span>
                </>
              ) : (
                <>
                  <span>{mode === "signin" ? "Sign in" : "Create account"}</span>
                  <Icon name="arrow" size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
