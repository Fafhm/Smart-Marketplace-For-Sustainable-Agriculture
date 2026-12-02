import Link from "next/link";
import LandingFilm from "../components/LandingFilm";

const features = [
  {
    title: "Verified farms",
    description: "Shop from growers whose certifications are reviewed by our team.",
    icon: "M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Zm-3-10 2 2 4-4",
  },
  {
    title: "Harvest traceability",
    description: "See the farm, growing region, and harvest date behind each product.",
    icon: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  },
  {
    title: "Estimated CO₂ savings",
    description: "GreenMarket estimates the CO₂ savings for each order of local, climate-smart produce.",
    icon: "M4 20c3-6 7-9 13-12M6 17c-3-8 5-13 14-13 0 9-5 17-13 14",
  },
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export default function Home() {
  return (
    <div className="landing">
      <section className="landing-panel landing-hero" aria-labelledby="landing-title">
        <LandingFilm scene="fields" />
        <div className="landing-wrap landing-intro">
          <h1 id="landing-title">Good food.<br /><em>Better roots.</em></h1>
          <p>Shop seasonal produce directly from verified farms practicing organic, regenerative, and water-efficient agriculture.</p>
          <div className="landing-actions">
            <Link href="/marketplace" className="landing-button">Shop the marketplace <Arrow /></Link>
            <Link href="/register" className="landing-button landing-glass">Sell your harvest <Arrow /></Link>
          </div>
        </div>
        <a className="landing-scroll" href="#why-greenmarket">How it works <span aria-hidden="true">↓</span></a>
      </section>
      <section id="why-greenmarket" className="landing-panel landing-benefits" aria-labelledby="benefits-title">
        <LandingFilm scene="harvest" />
        <div className="landing-wrap">
          <h2 id="benefits-title">Know where your<br /><em>food comes from.</em></h2>
          <div className="landing-features">
            {features.map(({ title, description, icon }) => (
              <article className="landing-feature landing-glass" key={title}>
                <svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={icon} />
                </svg>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
