"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { formatINR } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { Icon } from "./Icons";
import { ProductArt } from "./ProductArt";

export function ProductExplorer({
  products,
  featured,
}: {
  products: Product[];
  featured?: Product;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Product | null>(null);

  function open(product: Product) {
    setSelected(product);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <div className={featured ? "kits-wrap" : undefined}>
        {featured && (
          <section aria-labelledby="featured-heading" data-reveal="left">
            <div className="section-head">
              <h2 className="section-title" id="featured-heading"><span className="title-accent">Featured</span> build</h2>
            </div>
            <button
              type="button"
              className="featured glass"
              onClick={() => open(featured)}
              aria-label={`View and buy ${featured.name}`}
            >
              <span className="featured-art">
                <ProductArt slug={featured.slug} />
              </span>
              <span className="featured-info">
                <span className="demo-tag">Demonstration kit</span>
                <h3>{featured.name}</h3>
                <p>{featured.tagline}</p>
                <span className="price">{formatINR(featured.price)}</span>
                <span className="button-row">
                  <span className="btn btn-primary">
                    View &amp; buy kit <Icon name="arrow" size={16} />
                  </span>
                </span>
              </span>
            </button>
          </section>
        )}

        <div className="product-section">
          <div className="section-head" data-reveal="fade">
            <h2 className="section-title">
              {featured ? <><span className="title-accent">More</span> project kits</> : <><span className="title-accent">All</span> project kits</>}
            </h2>
            {featured && <p className="tiny">Tap a kit for the full component list.</p>}
          </div>
          <div className="product-grid">
            {products.map((product, index) => (
              <button
                type="button"
                key={product.slug}
                className="product-card glass"
                data-reveal="up"
                style={{ "--reveal-delay": `${Math.min(index, 5) * 70}ms` } as React.CSSProperties}
                onClick={() => open(product)}
                aria-label={`View details for ${product.name}`}
              >
                <span className="card-art">
                  <ProductArt slug={product.slug} />
                </span>
                <span className="card-body">
                  <h3>{product.name}</h3>
                  <p>{product.tagline}</p>
                  <span className="card-foot">
                    <span className="price">{formatINR(product.price)}</span>
                    <span>
                      Details <Icon name="chevron" size={14} />
                    </span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="details-dialog glass"
        aria-label={selected ? `${selected.name} details` : "Kit details"}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        {selected && (
          <>
            <div className="dialog-head">
              <span className="tiny muted">Kit details</span>
              <button type="button" className="icon-button" onClick={close} aria-label="Close details">
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="dialog-body">
              <div className="dialog-art">
                <ProductArt slug={selected.slug} />
                <span className="demo-tag">Demonstration kit</span>
              </div>
              <div>
                <h2>{selected.name}</h2>
                <p className="dialog-subtitle">{selected.tagline}</p>
                <p>{selected.description}</p>

                <p className="dialog-label">Inside the kit</p>
                <ul className="component-list">
                  {selected.components.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <p className="dialog-label">At a glance</p>
                <dl className="spec-grid">
                  {selected.specs.map((spec) => (
                    <div className="spec" key={spec.label}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <div className="dialog-foot">
              <div>
                <span className="tiny muted" style={{ display: "block" }}>Kit price</span>
                <span className="price">{formatINR(selected.price)}</span>
              </div>
              <div className="button-row">
                <Link href={`/products/${selected.slug}`} className="btn btn-ghost" onClick={close}>
                  Full details
                </Link>
                <Link href={`/checkout/${selected.slug}`} className="btn btn-primary" onClick={close}>
                  Buy kit <Icon name="arrow" size={16} />
                </Link>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
