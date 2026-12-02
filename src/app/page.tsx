import Link from "next/link";

export default function Home() {
  return (
    <div>
      <h1>Farm-fresh. Climate-smart. Delivered with transparency.</h1>
      <p>
        GreenMarket connects you directly with farmers practicing organic,
        regenerative, and water-efficient agriculture. Every listing shows the
        farm behind it, its certifications, and its sustainability practices.
      </p>
      <div style={{ display: "flex", gap: 12, margin: "24px 0" }}>
        <Link href="/marketplace" className="btn-primary">
          Browse the marketplace
        </Link>
        <Link href="/register" className="btn-primary" style={{ background: "#fff", color: "var(--green)" }}>
          Sell your harvest
        </Link>
      </div>
      <h2>Why buy here?</h2>
      <ul>
        <li><strong>Verified farms</strong> — certifications reviewed by our team.</li>
        <li><strong>Traceability</strong> — see the farm, region, and harvest date for every product.</li>
        <li><strong>Impact</strong> — each order shows an estimated CO₂ savings for choosing local, climate-smart produce.</li>
      </ul>
    </div>
  );
}
