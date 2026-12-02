import type { Metadata } from "next";
import Link from "next/link";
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
        <header className="site-header">
          <Link href="/" className="brand">
            🌱 GreenMarket
          </Link>
          <nav>
            <Link href="/marketplace">Marketplace</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/dashboard/farmer">Farmer Hub</Link>
            <Link href="/dashboard/admin">Admin</Link>
            <Link href="/login">Login</Link>
            <Link href="/register" className="btn-primary">
              Join
            </Link>
          </nav>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <p>
            Supporting climate-smart agriculture — shop local, eat sustainable.
          </p>
        </footer>
      </body>
    </html>
  );
}
