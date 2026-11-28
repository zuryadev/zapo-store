import { ProductExplorer } from "@/components/ProductExplorer";
import { getProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getProducts();
  const featured = products.find((product) => product.featured) ?? products[0];
  const description = "Project-ready robotics kits for Kerala makers. Pick a build, see every part inside, and get it delivered.";

  return (
    <div className="page home-page">
      <div className="pointer-glass-lens" aria-hidden="true" />
      <section className="hero">
        <div className="hero-ghost-layer" aria-hidden="true">
          <span className="hero-ghost">Zapo Store</span>
        </div>
        <h1 className="hero-title">
          <span className="line">
            Zapo
            <span className="glass-copy" aria-hidden="true">Zapo</span>
          </span>
          <span className="line">
            Store
            <span className="glass-copy" aria-hidden="true">Store</span>
          </span>
        </h1>
      </section>

      <div className="below-fold">
        <p className="hero-sub" data-reveal="fade">
          {description}
          <span className="glass-copy" aria-hidden="true">{description}</span>
        </p>
        <ProductExplorer products={products.filter((product) => product.slug !== featured?.slug)} featured={featured} />
      </div>
    </div>
  );
}
