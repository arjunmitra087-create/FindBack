"use client";

import { useState } from "next";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (res?.error) {
      setError("Invalid email or password");
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
      <div className="card" style={{ padding: "var(--spacing-8)", width: "100%", maxWidth: "400px" }}>
        <h1 className="h2" style={{ textAlign: "center", marginBottom: "var(--spacing-6)", color: "var(--primary)" }}>Welcome Back</h1>
        
        {error && <div style={{ padding: "1rem", backgroundColor: "var(--danger)", color: "white", borderRadius: "var(--radius-md)", marginBottom: "var(--spacing-4)", textAlign: "center" }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="student@college.edu"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "var(--spacing-4)" }} disabled={loading}>
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>
        
        <div style={{ marginTop: "var(--spacing-6)", textAlign: "center", color: "var(--text-secondary)" }}>
          Don't have an account? <Link href="/register" style={{ color: "var(--primary)", fontWeight: 500 }}>Sign Up</Link>
        </div>
      </div>
    </div>
  );
}
