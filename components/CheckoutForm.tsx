"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { formatINR } from "@/lib/catalog";
import { usePincodeAutofill, type PincodeStatus } from "@/lib/usePincodeAutofill";
import type { PincodeLookup } from "@/lib/pincode";
import type { Product, User } from "@/lib/types";
import { Icon } from "./Icons";
import { LoadingSpinner } from "./LoadingSpinner";
import { ProductArt } from "./ProductArt";

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

type CheckoutResponse =
  | { mode: "demo"; orderId: string }
  | { mode: "razorpay"; orderId: string; keyId: string; razorpayOrderId: string; amount: number }
  | { error: string };

export function CheckoutForm({
  product,
  user,
  payment,
}: {
  product: Product;
  user: User;
  payment: { configured: boolean; keyId: string };
}) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState({
    address_line1: user.address_line1 ?? "",
    address_line2: user.address_line2 ?? "",
    city: user.city ?? "",
    district: user.district ?? "",
    pincode: user.pincode ?? "",
  });

  const fillFromPincode = useCallback((result: PincodeLookup) => {
    setAddress((current) => ({ ...current, city: result.city, district: result.district }));
  }, []);
  const pinStatus = usePincodeAutofill(address.pincode, fillFromPincode);

  const pinMessage: Record<PincodeStatus, string> = {
    idle: "Kerala PIN only. City and district fill automatically.",
    loading: "Looking up your area…",
    found: "City and district filled from PIN. Edit if needed.",
    unavailable: "PIN not found. Enter city and district manually.",
  };

  const total = product.price * quantity;

  async function verifyPayment(payload: {
    orderId: string;
    paymentId: string;
    signature: string;
    razorpayOrderId: string;
  }) {
    const response = await fetch("/api/checkout/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Payment could not be verified. Contact us with your order reference.");
      setBusy(false);
      return;
    }
    router.push(`/order/${payload.orderId}`);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: product.slug, quantity, address }),
      });
      const data = (await response.json()) as CheckoutResponse;
      if ("error" in data) {
        setError(data.error);
        setBusy(false);
        return;
      }

      if (data.mode === "demo") {
        router.push(`/order/${data.orderId}`);
        return;
      }

      const ready = await loadRazorpay();
      if (!ready) {
        setError("Payment checkout could not load. Check your connection and try again.");
        setBusy(false);
        return;
      }

      const razorpay = new window.Razorpay!({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "Zapo Store",
        description: product.name,
        order_id: data.razorpayOrderId,
        prefill: { name: user.name, email: user.email, contact: user.phone },
        theme: { color: "#7c3aed" },
        handler: (paymentResponse) => {
          void verifyPayment({
            orderId: data.orderId,
            paymentId: paymentResponse.razorpay_payment_id,
            signature: paymentResponse.razorpay_signature,
            razorpayOrderId: paymentResponse.razorpay_order_id,
          });
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      razorpay.open();
    } catch {
      setError("Network error. Try again in a moment.");
      setBusy(false);
    }
  }

  return (
    <form className="checkout-grid" onSubmit={submit}>
      <div className="glass panel">
        <h2 className="section-title"><span className="title-accent">Order</span> summary</h2>
        <div className="summary-art"><ProductArt slug={product.slug} /></div>
        <h3 style={{ color: "#fff", fontFamily: "Unbounded", fontSize: "1rem", letterSpacing: "-0.03em", margin: "16px 0 6px" }}>
          {product.name}
        </h3>
        <p className="muted tiny">{product.tagline}</p>
        <div className="info-row" style={{ marginTop: 16 }}>
          <span>Quantity</span>
          <span className="qty-control">
            <button type="button" onClick={() => setQuantity((n) => Math.max(1, n - 1))} disabled={quantity <= 1} aria-label="Decrease quantity">
              <Icon name="minus" size={15} />
            </button>
            <span>{quantity}</span>
            <button type="button" onClick={() => setQuantity((n) => Math.min(5, n + 1))} disabled={quantity >= 5} aria-label="Increase quantity">
              <Icon name="plus" size={15} />
            </button>
          </span>
        </div>
        <div className="info-row"><span>Kit price</span><strong>{formatINR(product.price)}</strong></div>
        <div className="info-row"><span>Total</span><strong className="price">{formatINR(total)}</strong></div>
      </div>

      <div className="stack">
        <div className="glass panel">
          <h2 className="section-title"><span className="title-accent">Delivery</span> details</h2>
          <div className="form-grid">
            <div className="field full">
              <span className="label">Contact</span>
              <div className="readonly-value">{user.name} · {user.phone} · {user.email}</div>
              <span className="hint">Phone and email come from your profile and cannot be changed here.</span>
            </div>
            <div className="field full">
              <label className="label" htmlFor="checkout-address">Address line 1</label>
              <input id="checkout-address" className="input" required autoComplete="address-line1" value={address.address_line1} onChange={(e) => setAddress({ ...address, address_line1: e.target.value })} placeholder="House / building / street" />
            </div>
            <div className="field full">
              <label className="label" htmlFor="checkout-address2">Address line 2</label>
              <input id="checkout-address2" className="input" autoComplete="address-line2" value={address.address_line2} onChange={(e) => setAddress({ ...address, address_line2: e.target.value })} placeholder="Landmark, optional" />
            </div>
            <div className="field">
              <label className="label" htmlFor="checkout-pin">Pincode</label>
              <input id="checkout-pin" className="input" required inputMode="numeric" pattern="6[789][0-9]{4}" title="Enter a Kerala PIN code" autoComplete="postal-code" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} />
              <span className="pin-status" data-state={pinStatus}>
                {pinStatus === "loading" && <LoadingSpinner className="pin-spinner" />}
                {pinMessage[pinStatus]}
              </span>
            </div>
            <div className="field">
              <label className="label" htmlFor="checkout-city">City</label>
              <input id="checkout-city" className="input" required autoComplete="address-level2" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            </div>
            <div className="field">
              <label className="label" htmlFor="checkout-district">District</label>
              <input id="checkout-district" className="input" required autoComplete="address-level1" value={address.district} onChange={(e) => setAddress({ ...address, district: e.target.value })} />
            </div>
          </div>

          <div className="notice" style={{ marginTop: 20 }}>
            {payment.configured
              ? "Payment is processed securely by Razorpay. No card details are stored on this site."
              : "Demo payment mode: no money is charged. An order is created so you can verify the full flow."}
          </div>

          {error && <div className="form-error" style={{ marginTop: 14 }} role="alert">{error}</div>}

          <button className="btn btn-primary btn-block" type="submit" disabled={busy} style={{ marginTop: 18 }}>
            {busy ? (
              <>
                <LoadingSpinner />
                <span>Processing…</span>
              </>
            ) : (
              <>
                <span>Pay {formatINR(total)}</span>
                <Icon name="arrow" size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
