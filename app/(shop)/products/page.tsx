import { ProductExplorer } from "@/components/ProductExplorer";
import { getProducts } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Project kits — Zapo Store" };

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <div className="page">
      <div className="page-head" data-reveal="fade" data-title-tone="violet">
        <h1><span className="title-accent">Project</span> kits</h1>
        <p>Choose a build. Every kit lists exactly what arrives in the box.</p>
      </div>
      <div className="stack">
        <ProductExplorer products={products} />
      </div>
    </div>
  );
}
