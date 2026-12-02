import Link from "next/link";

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
    <article className="card product-card">
      <div className="product-card-meta muted">
        {[farmName, region].filter(Boolean).join(" · ")}
        {farmVerified && <span className="badge verified">Verified farm</span>}
      </div>
      <h2>
        <Link href={`/products/${id}`}>{name}</Link>
      </h2>
      {tags.length > 0 && (
        <div className="badge-row">
          {tags.map((tag) => (
            <span key={tag} className="badge">
              {tag}
            </span>
          ))}
        </div>
      )}
      <p className="product-card-price">
        <strong>${price}</strong>
        <span className="muted"> / {unit}</span>
      </p>
    </article>
  );
}
