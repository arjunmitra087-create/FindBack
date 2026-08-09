import Link from "next/link";
import { Search, PlusCircle, ShieldCheck, Zap, HeartHandshake, CheckCircle } from "lucide-react";

export default function Home() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-16)", paddingBottom: "var(--spacing-16)" }}>
      
      {/* Hero Section */}
      <section style={{ 
        backgroundColor: "var(--surface)", 
        padding: "var(--spacing-16) 0",
        borderBottom: "1px solid var(--border)",
        textAlign: "center"
      }}>
        <div className="container">
          <h1 className="h1" style={{ marginBottom: "var(--spacing-6)", color: "var(--primary)" }}>
            Lost Something? Found Something?<br />Let's Reunite It.
          </h1>
          <p className="h3 text-muted" style={{ maxWidth: "800px", margin: "0 auto var(--spacing-8)", fontWeight: 400 }}>
            LostLink connects lost and found reports, intelligently identifies potential matches, and provides a verification-based claim process to safely reunite people with their belongings.
          </p>
          
          <div style={{ display: "flex", gap: "var(--spacing-4)", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/report/lost" className="btn btn-primary" style={{ padding: "var(--spacing-3) var(--spacing-6)", fontSize: "1.125rem", gap: "0.5rem" }}>
              <PlusCircle size={20} /> Report Lost Item
            </Link>
            <Link href="/report/found" className="btn btn-accent" style={{ padding: "var(--spacing-3) var(--spacing-6)", fontSize: "1.125rem", gap: "0.5rem" }}>
              <HeartHandshake size={20} /> Report Found Item
            </Link>
            <Link href="/browse" className="btn btn-outline" style={{ padding: "var(--spacing-3) var(--spacing-6)", fontSize: "1.125rem", gap: "0.5rem" }}>
              <Search size={20} /> Browse Items
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="container">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "var(--spacing-6)" }}>
          {[
            { label: "Items Reported", value: "342" },
            { label: "Items Recovered", value: "215" },
            { label: "Active Listings", value: "127" },
          ].map((stat, i) => (
            <div key={i} className="card" style={{ padding: "var(--spacing-6)", textAlign: "center" }}>
              <div style={{ fontSize: "3rem", fontWeight: "bold", color: "var(--primary)", marginBottom: "var(--spacing-2)" }}>{stat.value}</div>
              <div className="text-muted" style={{ fontWeight: 500 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container" style={{ textAlign: "center" }}>
        <h2 className="h2" style={{ marginBottom: "var(--spacing-12)" }}>How It Works</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--spacing-8)", position: "relative" }}>
          
          {[
            { step: "1", title: "Report", desc: "Submit details of the lost or found item." },
            { step: "2", title: "Match", desc: "Our Smart Matching system finds potential links." },
            { step: "3", title: "Verify", desc: "Securely answer questions to prove ownership." },
            { step: "4", title: "Reunite", desc: "Meet up and successfully recover the item." },
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 1 }}>
              <div style={{ width: "4rem", height: "4rem", borderRadius: "var(--radius-full)", backgroundColor: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", fontWeight: "bold", marginBottom: "var(--spacing-4)" }}>
                {item.step}
              </div>
              <h3 className="h3" style={{ marginBottom: "var(--spacing-2)" }}>{item.title}</h3>
              <p className="text-muted">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section style={{ backgroundColor: "var(--surface)", padding: "var(--spacing-16) 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className="container">
          <h2 className="h2" style={{ textAlign: "center", marginBottom: "var(--spacing-12)" }}>Platform Features</h2>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "var(--spacing-8)" }}>
            
            <div className="card" style={{ padding: "var(--spacing-6)", display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
              <div style={{ color: "var(--primary)" }}><Zap size={40} /></div>
              <h3 className="h3">Smart Matching System</h3>
              <p className="text-muted">Our AI-inspired algorithm automatically compares lost and found reports to notify you of high-probability matches instantly.</p>
            </div>
            
            <div className="card" style={{ padding: "var(--spacing-6)", display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
              <div style={{ color: "var(--success)" }}><ShieldCheck size={40} /></div>
              <h3 className="h3">Secure Verification</h3>
              <p className="text-muted">Never worry about false claims. Finders can set security questions that claimants must answer to verify true ownership.</p>
            </div>
            
            <div className="card" style={{ padding: "var(--spacing-6)", display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
              <div style={{ color: "var(--accent)" }}><CheckCircle size={40} /></div>
              <h3 className="h3">Privacy First</h3>
              <p className="text-muted">Contact details are completely hidden until a claim is verified and approved by the finder. Your privacy is paramount.</p>
            </div>
            
          </div>
        </div>
      </section>

    </div>
  );
}
