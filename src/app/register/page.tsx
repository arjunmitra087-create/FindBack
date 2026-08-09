"use client";

import { useState } from "next";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Registration failed");
      }

      // Auto login after register
      const loginRes = await signIn("credentials", {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (loginRes?.error) {
        router.push("/login");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh", padding: "var(--spacing-8) 0" }}>
      <div className="card" style={{ padding: "var(--spacing-8)", width: "100%", maxWidth: "500px" }}>
        <h1 className="h2" style={{ textAlign: "center", marginBottom: "var(--spacing-6)", color: "var(--primary)" }}>Create an Account</h1>
        
        {error && <div style={{ padding: "1rem", backgroundColor: "var(--danger)", color: "white", borderRadius: "var(--radius-md)", marginBottom: "var(--spacing-4)", textAlign: "center" }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name</label>
            <input type="text" id="name" className="input-field" value={formData.name} onChange={handleChange} required placeholder="John Doe" />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="email">College Email</label>
            <input type="email" id="email" className="input-field" value={formData.email} onChange={handleChange} required placeholder="student@college.edu" />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="phone">Phone Number (Optional)</label>
            <input type="tel" id="phone" className="input-field" value={formData.phone} onChange={handleChange} placeholder="+1 234 567 8900" />
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input type="password" id="password" className="input-field" value={formData.password} onChange={handleChange} required placeholder="••••••••" minLength={6} />
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "var(--spacing-4)" }} disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>
        
        <div style={{ marginTop: "var(--spacing-6)", textAlign: "center", color: "var(--text-secondary)" }}>
          Already have an account? <Link href="/login" style={{ color: "var(--primary)", fontWeight: 500 }}>Log In</Link>
        </div>
      </div>
    </div>
  );
}
