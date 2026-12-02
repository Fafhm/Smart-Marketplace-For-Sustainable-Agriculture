"use client";

import PageHeading from "@/components/PageHeading";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Farmer dashboard: farm profile, listings CRUD, incoming orders (FR-18)
type Farm = {
  id: string;
  name: string;
  description: string | null;
  region: string | null;
  isVerified: boolean;
  methods: string[];
  products: { id: string; name: string; price: string; unit: string; stockQty: number; status: string }[];
};

export default function FarmerDashboard() {
  const router = useRouter();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [orders, setOrders] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "vegetables",
    price: "",
    unit: "kg",
    stockQty: "",
    tags: "",
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const farmRes = await fetch("/api/farms/me");
    if (farmRes.status === 403) {
      router.push("/login");
      return;
    }
    const farmData = await farmRes.json();
    setFarm(farmData.farm);
    const ordersRes = await fetch("/api/orders");
    if (ordersRes.ok) setOrders((await ordersRes.json()).orders ?? []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, [router]);

  async function saveFarm(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    await fetch("/api/farms/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fd.get("name"),
        description: fd.get("description"),
        region: fd.get("region"),
        methods: String(fd.get("methods"))
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    setMsg("Farm profile saved");
    load();
  }

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        description: form.description,
        category: form.category,
        price: Number(form.price),
        unit: form.unit,
        stockQty: Number(form.stockQty),
        sustainabilityTags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      }),
    });
    setMsg(res.ok ? "Listing submitted for approval" : "Failed to create listing");
    if (res.ok) setForm({ ...form, name: "", description: "", price: "", stockQty: "", tags: "" });
    load();
  }

  async function setStatus(orderId: string, status: string) {
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    load();
  }

  if (loading)
    return (
      <p className="empty-state" role="status">
        Loading dashboard…
      </p>
    );

  return (
    <div className="dashboard">
      <PageHeading
        title="Farmer Hub"
        description="Manage your farm profile, product listings, and incoming orders."
      />
      {farm?.isVerified ? (
        <p className="badge verified">✔ Verified farm</p>
      ) : (
        <p className="muted">Verification pending — submit certifications to an admin.</p>
      )}

      <div className="dashboard-forms">
        <section className="card dashboard-panel">
          <h2>Farm profile</h2>
          <form onSubmit={saveFarm}>
            <label>
              Farm name
              <input name="name" defaultValue={farm?.name} />
            </label>
            <label>
              Description
              <textarea name="description" defaultValue={farm?.description ?? ""} />
            </label>
            <label>
              Region
              <input name="region" defaultValue={farm?.region ?? ""} />
            </label>
            <label>
              Farming methods (comma-separated)
              <input
                name="methods"
                defaultValue={farm?.methods.join(", ")}
                placeholder="organic, regenerative"
              />
            </label>
            <button className="btn-primary">Save profile</button>
            {msg ? (
              <p className="info-note" role="status">
                {msg}
              </p>
            ) : null}
          </form>
        </section>
        <section className="card dashboard-panel">
          <h2>Add a listing</h2>
          <form onSubmit={createProduct}>
            <label>
              Name
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label>
              Description
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </label>
            <label>
              Category
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {["vegetables", "fruits", "grains", "seeds", "eco-inputs", "packaged"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Price
              <input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </label>
            <label>
              Unit
              <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </label>
            <label>
              Stock quantity
              <input
                type="number"
                value={form.stockQty}
                onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
                required
              />
            </label>
            <label>
              Sustainability tags (comma-separated)
              <input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="organic, carbon-smart"
              />
            </label>
            <button className="btn-primary">Submit for approval</button>
          </form>
        </section>
      </div>
      <section className="card dashboard-panel">
        <h2>My listings</h2>
        {!farm?.products.length ? (
          <p className="muted">No listings yet.</p>
        ) : (
          <div className="table-scroll" tabIndex={0} role="region" aria-label="My listings">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {farm?.products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>
                      ${p.price}/{p.unit}
                    </td>
                    <td>{p.stockQty}</td>
                    <td>{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="card dashboard-panel">
        <h2>Incoming orders</h2>
        {orders.length === 0 ? (
          <p className="muted">No orders yet.</p>
        ) : (
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Incoming orders">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Buyer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id as string}>
                    <td>{(o.createdAt as string).slice(0, 10)}</td>
                    <td>{(o.buyer as Record<string, unknown>)?.name as string}</td>
                    <td>${String(o.total)}</td>
                    <td>{o.status as string}</td>
                    <td>
                      {o.status === "PLACED" ? (
                        <button
                          className="btn-secondary"
                          onClick={() => setStatus(o.id as string, "CONFIRMED")}
                        >
                          Confirm
                        </button>
                      ) : null}
                      {o.status === "CONFIRMED" ? (
                        <button
                          className="btn-secondary"
                          onClick={() => setStatus(o.id as string, "SHIPPED")}
                        >
                          Mark shipped
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
