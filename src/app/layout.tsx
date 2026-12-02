import type { Metadata } from "next";
import Link from "next/link";
import SiteNavigation from "../components/SiteNavigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenMarket — Sustainable Agriculture Marketplace",
  description:
    "Buy organic and climate-smart products directly from verified farmers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header">
          <Link href="/" className="brand">
            <span className="brand-mark" aria-hidden="true">g.</span> GreenMarket
          </Link>
          <SiteNavigation />
        </header>
        <main id="main-content" className="container" tabIndex={-1}>{children}</main>
        <footer className="site-footer">
          <p>
            Supporting climate-smart agriculture — shop local, eat sustainable.
          </p>
        </footer>
      </body>
    </html>
  );
}
