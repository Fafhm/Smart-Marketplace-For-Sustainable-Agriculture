"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { addToCart } from "@/lib/cart";

type Product = {
  id: string; name: string; description: string; price: string; unit: string;
  stockQty: number; sustainabilityTags: string[]; harvestDate: string | null;
  farm: { name: string; region: string | null; isVerified: boolean; story: string | null; methods: string[] };
  reviews: { id: string; rating: number; comment: string | null; user: { name: string } }[];
};

// Product detail page: farm info, badges, traceability, reviews (FR-13, FR-21, FR-22)
export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`).then((r) => r.json()).then(setProduct);
  }, [id]);

  if (!product) return <p>Loading…</p>;

  return (
    <div>
      <h1>{product.name}</h1>
      <p className="muted">
        From <strong>{product.farm.name}</strong>
        {product.farm.isVerified ? <span className="badge verified">✔ Verified farm</span> : null}
        {product.farm.region ? ` · ${product.farm.region}` : ""}
      </p>
      <p>{product.description}</p>
      <p><strong>${product.price}</strong> / {product.unit} · {product.stockQty} in stock</p>
      <div style={{ margin: "8px 0" }}>
        {product.sustainabilityTags.map((t) => <span key={t} className="badge">{t}</span>)}
      </div>
      <p className="muted">
        Farming methods: {product.farm.methods.join(", ") || "—"}
        {product.harvestDate ? ` · Harvested ${new Date(product.harvestDate).toLocaleDateString()}` : ""}
      </p>
      {product.farm.story ? <blockquote>{product.farm.story}</blockquote> : null}

      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          type="number" min={1} max={product.stockQty} value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          style={{ width: 80 }}
        />
        <button
          className="btn-primary"
          onClick={() => {
            addToCart({ productId: product.id, name: product.name, price: Number(product.price), unit: product.unit, quantity: qty });
            setAdded(true);
          }}
        >
          Add to cart
        </button>
        {added ? <span className="success">Added!</span> : null}
      </div>

      <h2 style={{ marginTop: 32 }}>Reviews</h2>
      {product.reviews.length === 0 ? <p className="muted">No reviews yet.</p> : product.reviews.map((r) => (
        <div key={r.id} className="card" style={{ marginBottom: 8 }}>
          <strong>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</strong> — {r.user.name}
          {r.comment ? <p className="muted">{r.comment}</p> : null}
        </div>
      ))}
    </div>
  );
}
