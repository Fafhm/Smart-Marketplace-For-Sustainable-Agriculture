"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { addToCart } from "@/lib/cart";

type Product = {
  id: string;
  name: string;
  description: string;
  price: string;
  unit: string;
  stockQty: number;
  sustainabilityTags: string[];
  harvestDate: string | null;
  farm: { name: string; region: string | null; isVerified: boolean; story: string | null; methods: string[] };
  reviews: { id: string; rating: number; comment: string | null; user: { name: string } }[];
};

// Product detail page: farm info, badges, traceability, reviews (FR-13, FR-21, FR-22)
export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setProduct(null);
    setError("");
    setQty(1);
    setAdded(false);

    fetch(`/api/products/${id}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            response.status === 404 ? "This product could not be found." : "This product could not load.",
          );
        }
        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setProduct(data);
      })
      .catch((failure: Error) => {
        if (!controller.signal.aborted) setError(failure.message);
      });

    return () => controller.abort();
  }, [id]);

  if (error || !product)
    return (
      <div className="empty-state">
        <p role={error ? "alert" : "status"}>{error || "Loading product…"}</p>
        <Link href="/marketplace">Back to marketplace</Link>
      </div>
    );

  const canAdd = Number.isInteger(qty) && qty >= 1 && qty <= product.stockQty;

  return (
    <>
      <Link className="back-link" href="/marketplace">
        ← Marketplace
      </Link>
      <div className="shop-layout">
        <article className="card detail-panel">
          <p className="muted">{[product.farm.name, product.farm.region].filter(Boolean).join(" · ")}</p>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <div className="badge-row">
            {product.farm.isVerified && <span className="badge verified">Verified farm</span>}
            {product.sustainabilityTags.map((tag) => (
              <span key={tag} className="badge">
                {tag}
              </span>
            ))}
          </div>
          <section className="detail-traceability">
            <h2>About the farm</h2>
            {product.farm.story && <p>{product.farm.story}</p>}
            <dl>
              <dt>Farming methods</dt>
              <dd>{product.farm.methods.join(", ") || "Unspecified"}</dd>
              {product.harvestDate && (
                <>
                  <dt>Harvest date</dt>
                  <dd>{new Date(product.harvestDate).toLocaleDateString()}</dd>
                </>
              )}
            </dl>
          </section>
        </article>
        <aside className="card order-summary">
          <h2 className="detail-price">
            ${product.price} <small> / {product.unit}</small>
          </h2>
          <p className="muted">{product.stockQty > 0 ? `${product.stockQty} in stock` : "Out of stock"}</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!canAdd) return;
              addToCart({
                productId: product.id,
                name: product.name,
                price: Number(product.price),
                unit: product.unit,
                quantity: qty,
              });
              setAdded(true);
            }}
          >
            <label>
              Quantity
              <input
                type="number"
                min={1}
                max={product.stockQty}
                value={Number.isNaN(qty) ? "" : qty}
                onChange={(event) => setQty(event.target.valueAsNumber)}
                disabled={product.stockQty === 0}
                required
              />
            </label>
            <button className="btn-primary stretch" type="submit" disabled={!canAdd}>
              Add to cart
            </button>
          </form>
          {added && (
            <p className="success" role="status">
              Added to cart. <Link href="/cart">View cart</Link>
            </p>
          )}
        </aside>
      </div>
      <section className="card review-panel">
        <h2>Reviews</h2>
        {product.reviews.length === 0 ? (
          <p className="muted">No reviews yet.</p>
        ) : (
          product.reviews.map((review) => (
            <article key={review.id}>
              <strong aria-label={`${review.rating} out of 5 stars`}>
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </strong>
              <span> {review.user.name}</span>
              {review.comment && <p className="muted">{review.comment}</p>}
            </article>
          ))
        )}
      </section>
    </>
  );
}
