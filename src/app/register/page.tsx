"use client";

import PageHeading from "@/components/PageHeading";
import Link from "next/link";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "BUYER" });
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(typeof d.error === "string" ? d.error : "Registration failed — check your inputs");
      return;
    }
    router.push(form.role === "FARMER" ? "/dashboard/farmer" : "/marketplace");
    router.refresh();
  }

  return (
    <div className="auth-layout">
      <div className="auth-image" aria-hidden="true" />
      <section className="auth-content">
        <PageHeading
          title="Join GreenMarket"
          description="Shop directly from farms or sign up to sell your harvest."
        />
        <form onSubmit={submit}>
          <label>
            I am a…
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="BUYER">Buyer — I want to purchase products</option>
              <option value="FARMER">Farmer — I want to sell products</option>
            </select>
          </label>
          <label>
            Name
            <input
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Password (min 8 chars)
            <input
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={8}
            />
          </label>
          {error ? (
            <p className="error" role="alert">
              {error}
            </p>
          ) : null}
          <button className="btn-primary stretch" type="submit">
            Create account
          </button>
        </form>
        <p className="auth-alternate muted">
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      </section>
    </div>
  );
}
