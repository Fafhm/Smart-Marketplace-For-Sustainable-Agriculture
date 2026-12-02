"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";

// Marketplace with search + filters (FR-10..FR-12)
const TAGS = ["organic", "pesticide-free", "carbon-smart", "water-efficient", "fair-trade"];
const CATEGORIES = ["vegetables", "fruits", "grains", "seeds", "eco-inputs", "packaged"];

export default function MarketplacePage() {
  const [products, setProducts] = useState<Record<string, unknown>[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [region, setRegion] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (tag) params.set("tag", tag);
    if (region) params.set("region", region);
    setLoading(true);
    fetch(`/api/products?${params}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .finally(() => setLoading(false));
  }, [q, category, tag, region]);

  return (
    <div>
      <h1>Marketplace</h1>
      <div className="filters">
        <input placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={tag} onChange={(e) => setTag(e.target.value)}>
          <option value="">All sustainability tags</option>
          {TAGS.map((t) => <option key={t}>{t}</option>)}
        </select>
        <input placeholder="Region" value={region} onChange={(e) => setRegion(e.target.value)} />
      </div>
      {loading ? <p>Loading…</p> : products.length === 0 ? <p>No products match your filters.</p> : (
        <div className="card-grid">
          {products.map((p) => (
            <ProductCard
              key={p.id as string}
              id={p.id as string}
              name={p.name as string}
              price={String(p.price)}
              unit={p.unit as string}
              farmName={(p.farm as Record<string, unknown>)?.name as string}
              farmVerified={(p.farm as Record<string, unknown>)?.isVerified as boolean}
              region={(p.farm as Record<string, unknown>)?.region as string}
              tags={(p.sustainabilityTags as string[]) ?? []}
            />
          ))}
        </div>
      )}
    </div>
  );
}
