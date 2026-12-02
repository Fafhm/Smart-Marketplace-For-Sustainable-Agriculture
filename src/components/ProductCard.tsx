import Link from "next/link";

// Product card shared by marketplace and home page.
type Props = {
  id: string;
  name: string;
  price: number | string;
  unit: string;
  farmName?: string;
  farmVerified?: boolean;
  region?: string | null;
  tags: string[];
};

export default function ProductCard({ id, name, price, unit, farmName, farmVerified, region, tags }: Props) {
  return (
    <div className="card">
      <Link href={`/products/${id}`}>
        <h3 style={{ margin: "0 0 4px" }}>{name}</h3>
      </Link>
      <p className="muted" style={{ margin: "0 0 8px", fontSize: "0.85rem" }}>
        {farmName}
        {farmVerified ? <span className="badge verified">✔ Verified farm</span> : null}
        {region ? ` · ${region}` : ""}
      </p>
      <p>
        <strong>${price}</strong> / {unit}
      </p>
      <div>
        {tags.map((t) => (
          <span key={t} className="badge">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
