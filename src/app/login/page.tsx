"use client";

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
    router.push(user.role === "FARMER" ? "/dashboard/farmer" : user.role === "ADMIN" ? "/dashboard/admin" : "/marketplace");
    router.refresh();
  }

  return (
    <div style={{ maxWidth: 380, margin: "40px auto" }}>
      <h1>Log in</h1>
      <form onSubmit={submit}>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error ? <p className="error">{error}</p> : null}
        <button className="btn-primary" type="submit">Log in</button>
      </form>
      <p className="muted" style={{ marginTop: 12 }}>No account? Use the Join button in the header.</p>
    </div>
  );
}
