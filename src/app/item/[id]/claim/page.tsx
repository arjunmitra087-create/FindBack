"use client";

import { useState } from "next";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";

export default function ClaimItemPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  
  const [answers, setAnswers] = useState({
    marks: "",
    contents: "",
    model: "",
    hidden: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setAnswers({ ...answers, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/claims", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: params.id, answers: JSON.stringify(answers) })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to submit claim");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 3000);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container" style={{ padding: "var(--spacing-16) 0", textAlign: "center" }}>
        <div className="card" style={{ padding: "var(--spacing-8)", maxWidth: "500px", margin: "0 auto", backgroundColor: "var(--surface)" }}>
          <ShieldCheck size={64} style={{ color: "var(--success)", margin: "0 auto var(--spacing-4)" }} />
          <h2 className="h2" style={{ marginBottom: "var(--spacing-2)" }}>Claim Submitted</h2>
          <p className="text-muted">The original reporter has been notified and will review your answers. You'll be redirected to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "var(--spacing-8) 0" }}>
      <div style={{ textAlign: "center", marginBottom: "var(--spacing-8)" }}>
        <h1 className="h1" style={{ color: "var(--primary)" }}>Verification & Claim</h1>
        <p className="text-muted text-lg">Please answer the following questions to verify ownership/possession.</p>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: "var(--spacing-8)", maxWidth: "600px", margin: "0 auto" }}>
        {error && <div style={{ padding: "1rem", backgroundColor: "var(--danger)", color: "white", borderRadius: "var(--radius-md)", marginBottom: "var(--spacing-6)", textAlign: "center" }}>{error}</div>}

        <div className="form-group">
          <label className="form-label" htmlFor="marks">1. Are there any unique scratches, dents, or marks on the item?</label>
          <textarea id="marks" className="input-field" value={answers.marks} onChange={handleChange} required rows={2} />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="contents">2. What specific items were inside (if it's a bag/wallet)?</label>
          <textarea id="contents" className="input-field" value={answers.contents} onChange={handleChange} rows={2} />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="model">3. What is the exact model or serial number (if known)?</label>
          <input type="text" id="model" className="input-field" value={answers.model} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="hidden">4. Describe a detail that is NOT visible in the public listing photo.</label>
          <textarea id="hidden" className="input-field" value={answers.hidden} onChange={handleChange} required rows={3} />
        </div>

        <div style={{ marginTop: "var(--spacing-6)", backgroundColor: "rgba(245, 158, 11, 0.1)", borderLeft: "4px solid var(--warning)", padding: "var(--spacing-4)", borderRadius: "0 var(--radius-md) var(--radius-md) 0" }}>
          <strong>Privacy Note:</strong> Your contact details remain hidden until the reporter approves this claim.
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "var(--spacing-6)", padding: "var(--spacing-3)", fontSize: "1.125rem" }} disabled={loading}>
          {loading ? "Submitting..." : "Submit Claim for Review"}
        </button>
      </form>
    </div>
  );
}
