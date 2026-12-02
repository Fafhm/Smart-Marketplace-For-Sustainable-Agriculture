"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Admin dashboard: metrics, listing moderation, farm verification (FR-26, FR-27)
type AdminData = {
  pendingListings: { id: string; name: string; farm: { name: string } }[];
  verificationRequests: { id: string; farmId: string; farm: { name: string } }[];
  metrics: { userCount: number; orderCount: number; gmv: number };
};

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await fetch("/api/admin");
    if (res.status === 403) { router.push("/login"); return; }
    setData(await res.json());
  }
  useEffect(() => { load(); }, [router]);

  async function act(action: string, targetId: string) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, targetId }),
    });
    setMsg(res.ok ? "Done" : "Action failed");
    load();
  }

  if (!data) return <p>Loading…</p>;

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <div className="card-grid" style={{ marginBottom: 24 }}>
        <div className="card"><strong>{data.metrics.userCount}</strong><br />Users</div>
        <div className="card"><strong>{data.metrics.orderCount}</strong><br />Orders</div>
        <div className="card"><strong>${String(data.metrics.gmv)}</strong><br />GMV</div>
      </div>
      {msg ? <p className="success">{msg}</p> : null}

      <h2>Listings awaiting approval</h2>
      {data.pendingListings.length === 0 ? <p className="muted">Nothing pending.</p> : (
        <table>
          <thead><tr><th>Product</th><th>Farm</th><th>Actions</th></tr></thead>
          <tbody>
            {data.pendingListings.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.farm.name}</td>
                <td>
                  <button onClick={() => act("approve_listing", p.id)}>Approve</button>{" "}
                  <button onClick={() => act("flag_listing", p.id)}>Flag</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Farm verification requests</h2>
      {data.verificationRequests.length === 0 ? <p className="muted">No pending requests.</p> : (
        <table>
          <thead><tr><th>Farm</th><th>Actions</th></tr></thead>
          <tbody>
            {data.verificationRequests.map((r) => (
              <tr key={r.id}>
                <td>{r.farm.name}</td>
                <td>
                  <button onClick={() => act("verify_farm", r.farmId)}>Verify</button>{" "}
                  <button onClick={() => act("reject_farm", r.farmId)}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
