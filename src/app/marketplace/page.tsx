"use client";

import PageHeading from "@/components/PageHeading";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";

// Marketplace with search + filters (FR-10..FR-12)
const TAGS = ["organic", "pesticide-free", "carbon-smart", "water-efficient", "fair-trade"];
const CATEGORIES = ["vegetables", "fruits", "grains", "seeds", "eco-inputs", "packaged"];

type Listing = {
  id: string;
  name: string;
  price: string | number;
  unit: string;
  farm?: { name: string; isVerified: boolean; region: string | null };
  sustainabilityTags?: string[];
};

export default function MarketplacePage() {
  const [products, setProducts] = useState<Listing[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [region, setRegion] = useState("");
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (tag) params.set("tag", tag);
    if (region) params.set("region", region);
    setLoading(true);
    setError(false);
    fetch(`/api/products?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load products");
        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setProducts(data.products ?? []);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [q, category, tag, region]);

  return (
    <div>
      <div className="market-banner">
        <PageHeading
          title="Marketplace"
          description="Explore seasonal food and supplies from the farms that produce them."
        />
      </div>
      <div className="filters">
        <label>
          Search
          <input
            type="search"
            placeholder="Search products"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Sustainability
          <select value={tag} onChange={(e) => setTag(e.target.value)}>
            <option value="">All sustainability tags</option>
            {TAGS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Region
          <input placeholder="Enter a region" value={region} onChange={(e) => setRegion(e.target.value)} />
        </label>
      </div>
      {loading ? (
        <p className="empty-state" role="status">
          Loading products…
        </p>
      ) : error ? (
        <p className="empty-state error" role="alert">
          Products could not load. Refresh the page to try again.
        </p>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <h2>No matching products</h2>
          <p>Try another search or clear your filters.</p>
          <button
            className="btn-secondary"
            type="button"
            onClick={() => {
              setQ("");
              setCategory("");
              setTag("");
              setRegion("");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              name={p.name}
              price={p.price}
              unit={p.unit}
              farmName={p.farm?.name}
              farmVerified={p.farm?.isVerified}
              region={p.farm?.region}
              tags={p.sustainabilityTags ?? []}
            />
          ))}
        </div>
      )}
    </div>
  );
}
