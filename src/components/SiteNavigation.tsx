"use client";

import Link from "next/link";
import { useRef } from "react";

const links = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/cart", label: "Cart" },
  { href: "/dashboard/farmer", label: "Farmer Hub" },
  { href: "/dashboard/admin", label: "Admin" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Join", className: "btn-primary" },
];

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  return links.map(({ href, label, className }) => (
    <Link key={href} href={href} className={className} onClick={onNavigate}>
      {label}
    </Link>
  ));
}

export default function SiteNavigation() {
  const menu = useRef<HTMLDetailsElement>(null);
  const menuToggle = useRef<HTMLElement>(null);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <>
      <nav className="site-nav-desktop" aria-label="Main navigation">
        <NavigationLinks />
      </nav>
      <details
        className="site-nav-mobile"
        ref={menu}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !menu.current?.open) return;
          closeMenu();
          menuToggle.current?.focus();
        }}
      >
        <summary ref={menuToggle}>Menu</summary>
        <nav aria-label="Main navigation">
          <NavigationLinks onNavigate={closeMenu} />
        </nav>
      </details>
    </>
  );
}
