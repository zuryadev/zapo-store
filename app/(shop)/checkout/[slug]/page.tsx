import { notFound, redirect } from "next/navigation";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";
import { loginWithNext } from "@/lib/return-path";
import { publicKeyId, razorpayConfigured } from "@/lib/razorpay";
import { getProduct } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout — Zapo Store" };

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(loginWithNext(`/checkout/${encodeURIComponent(slug)}`));

  return (
    <div className="page">
      <div className="page-head" data-title-tone="violet">
        <h1><span className="title-accent">Checkout</span></h1>
        <p>One kit, one payment, delivered within Kerala.</p>
      </div>
      <div className="stack">
        <CheckoutForm
          product={product}
          user={user}
          payment={{ configured: razorpayConfigured, keyId: publicKeyId }}
        />
      </div>
    </div>
  );
}
