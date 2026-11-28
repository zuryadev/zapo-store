"use client";

import { useState } from "react";
import { Icon } from "./Icons";
import { LoadingSpinner } from "./LoadingSpinner";

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not send your message.");
        return;
      }
      setSent(true);
      setForm({ name: "", email: "", message: "" });
    } catch {
      setError("Network error. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="glass panel">
        <div className="form-success" role="status">
          <strong>Message received.</strong> We will reply to your email soon.
        </div>
        <button type="button" className="btn btn-ghost" style={{ marginTop: 16 }} onClick={() => setSent(false)}>
          Write another message
        </button>
      </div>
    );
  }

  return (
    <form className="glass panel form-grid" onSubmit={submit}>
      <div className="field">
        <label className="label" htmlFor="contact-name">Your name</label>
        <input id="contact-name" className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="field">
        <label className="label" htmlFor="contact-email">Email address</label>
        <input id="contact-email" className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div className="field full">
        <label className="label" htmlFor="contact-message">Message</label>
        <textarea id="contact-message" className="input" required minLength={10} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us which kit you are planning…" />
      </div>
      {error && <div className="form-error full" role="alert">{error}</div>}
      <div className="field full">
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? (
            <>
              <LoadingSpinner />
              <span>Sending…</span>
            </>
          ) : (
            <>
              <span>Send message</span>
              <Icon name="arrow" size={16} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
