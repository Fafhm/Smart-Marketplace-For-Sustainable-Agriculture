"use client";

import PageHeading from "@/components/PageHeading";
import Link from "next/link";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      setError("Invalid email or password");
      return;
    }
    const user = await res.json();
    const returnToCheckout = new URLSearchParams(window.location.search).get("next") === "/checkout";
    const dashboard =
      user.role === "FARMER"
        ? "/dashboard/farmer"
        : user.role === "ADMIN"
          ? "/dashboard/admin"
          : "/marketplace";
    router.push(returnToCheckout ? "/checkout" : dashboard);
    router.refresh();
  }

  return (
    <div className="auth-layout">
      <div className="auth-image" aria-hidden="true" />
      <section className="auth-content">
        <PageHeading title="Log in" description="Welcome back to GreenMarket." />
        <form onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error ? (
            <p className="error" role="alert">
              {error}
            </p>
          ) : null}
          <button className="btn-primary stretch" type="submit">
            Log in
          </button>
        </form>
        <p className="auth-alternate muted">
          New to GreenMarket? <Link href="/register">Create an account</Link>
        </p>
      </section>
    </div>
  );
}
