import Link from "next/link";
import { notFound } from "next/navigation";
import { formatINR } from "@/lib/catalog";
import { getProduct } from "@/lib/store";
import { Icon } from "@/components/Icons";
import { ProductArt } from "@/components/ProductArt";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <div className="page">
      <div className="page-head">
        <Link href="/products" className="tiny muted" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
          ← All kits
        </Link>
        <h1 className="title-accent" style={{ marginTop: 18 }}>{product.name}</h1>
        <p>{product.tagline}</p>
      </div>

      <div className="stack">
        <div className="two-col">
          <div className="glass panel">
            <div className="summary-art"><ProductArt slug={product.slug} /></div>
            <span className="demo-tag" style={{ marginTop: 12 }}>Demonstration kit</span>
          </div>
          <div className="glass panel">
            <p className="muted" style={{ fontSize: "0.88rem", lineHeight: 1.7 }}>{product.description}</p>
            <p className="dialog-label">Inside the kit</p>
            <ul className="component-list">
              {product.components.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="dialog-label">At a glance</p>
            <dl className="spec-grid">
              {product.specs.map((spec) => (
                <div className="spec" key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
            <div className="dialog-foot" style={{ padding: "24px 0 0", marginTop: 22 }}>
              <div>
                <span className="tiny muted" style={{ display: "block" }}>Kit price</span>
                <span className="price">{formatINR(product.price)}</span>
              </div>
              <Link href={`/checkout/${product.slug}`} className="btn btn-primary">
                Buy kit <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
