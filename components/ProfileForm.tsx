"use client";

import { useCallback, useState } from "react";
import { usePincodeAutofill, type PincodeStatus } from "@/lib/usePincodeAutofill";
import type { PincodeLookup } from "@/lib/pincode";
import type { User } from "@/lib/types";
import { Icon } from "./Icons";
import { LoadingSpinner } from "./LoadingSpinner";

type Editable = Pick<
  User,
  "name" | "username" | "alt_phone" | "address_line1" | "address_line2" | "city" | "district" | "pincode"
>;

export function ProfileForm({ user }: { user: User }) {
  const [form, setForm] = useState<Editable>({
    name: user.name,
    username: user.username,
    alt_phone: user.alt_phone ?? "",
    address_line1: user.address_line1 ?? "",
    address_line2: user.address_line2 ?? "",
    city: user.city ?? "",
    district: user.district ?? "",
    pincode: user.pincode ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const fillFromPincode = useCallback((result: PincodeLookup) => {
    setForm((current) => ({ ...current, city: result.city, district: result.district }));
    setSaved(false);
  }, []);
  const pinStatus = usePincodeAutofill(form.pincode ?? "", fillFromPincode);

  function update(key: keyof Editable, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not save your profile.");
        return;
      }
      setSaved(true);
    } catch {
      setError("Network error. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  const pinMessage: Record<PincodeStatus, string> = {
    idle: "Kerala PIN only. City and district fill automatically.",
    loading: "Looking up your area…",
    found: "City and district filled from PIN. Edit if needed.",
    unavailable: "PIN not found. Enter city and district manually.",
  };

  const field = (key: keyof Editable, label: string, full = false, placeholder = "") => (
    <div className={`field${full ? " full" : ""}`}>
      <label className="label" htmlFor={`profile-${key}`}>{label}</label>
      <input
        id={`profile-${key}`}
        className="input"
        value={form[key] ?? ""}
        placeholder={placeholder}
        autoComplete={
          key === "name"
            ? "name"
            : key === "alt_phone"
              ? "tel"
              : key === "address_line1"
                ? "address-line1"
                : key === "address_line2"
                  ? "address-line2"
                  : undefined
        }
        onChange={(e) => update(key, e.target.value)}
      />
    </div>
  );

  return (
    <form className="glass panel form-grid" onSubmit={submit}>
      {field("name", "Full name")}
      {field("username", "Username")}

      <div className="field full">
        <span className="label">Fixed details</span>
        <div className="readonly-value">
          {user.email} · {user.phone}
        </div>
        <span className="hint">Email and phone number cannot be changed.</span>
      </div>

      {field("alt_phone", "Alternative number", false, "Optional")}
      <div className="field">
        <label className="label" htmlFor="profile-pincode">Pincode</label>
        <input
          id="profile-pincode"
          className="input"
          inputMode="numeric"
          pattern="6[789][0-9]{4}"
          title="Enter a Kerala PIN code"
          autoComplete="postal-code"
          value={form.pincode ?? ""}
          placeholder="Kerala PIN"
          onChange={(e) => update("pincode", e.target.value)}
        />
        <span className="pin-status" data-state={pinStatus}>
          {pinStatus === "loading" && <LoadingSpinner className="pin-spinner" />}
          {pinMessage[pinStatus]}
        </span>
      </div>
      {field("address_line1", "Address line 1", true, "House / building / street")}
      {field("address_line2", "Address line 2", true, "Landmark, optional")}
      <div className="field">
        <label className="label" htmlFor="profile-city">City</label>
        <input
          id="profile-city"
          className="input"
          autoComplete="address-level2"
          value={form.city ?? ""}
          placeholder="e.g. Alappuzha"
          onChange={(e) => update("city", e.target.value)}
        />
      </div>
      <div className="field">
        <label className="label" htmlFor="profile-district">District</label>
        <input
          id="profile-district"
          className="input"
          autoComplete="address-level1"
          value={form.district ?? ""}
          placeholder="e.g. Alappuzha"
          onChange={(e) => update("district", e.target.value)}
        />
      </div>

      {error && <div className="form-error full" role="alert">{error}</div>}
      {saved && <div className="form-success full" role="status">Profile saved.</div>}

      <div className="field full">
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? (
            <>
              <LoadingSpinner />
              <span>Saving…</span>
            </>
          ) : (
            <>
              <span>Save changes</span>
              <Icon name="check" size={16} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
