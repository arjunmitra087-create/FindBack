"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Search, PlusCircle, User, LogOut } from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav style={{ backgroundColor: "var(--surface)", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 10 }}>
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "4rem" }}>
        
        <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-8)" }}>
          <Link href="/" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "var(--primary)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Search size={28} />
            LostLink
          </Link>
          
          <div style={{ display: "flex", gap: "var(--spacing-4)" }}>
            <Link href="/browse" style={{ fontWeight: 500 }} className="text-muted">Browse Items</Link>
            <Link href="/about" style={{ fontWeight: 500 }} className="text-muted">How It Works</Link>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-4)" }}>
          {session ? (
            <>
              <Link href="/report/lost" className="btn btn-outline" style={{ display: "flex", gap: "0.5rem" }}>
                <PlusCircle size={18} /> Report Lost
              </Link>
              <Link href="/report/found" className="btn btn-primary" style={{ display: "flex", gap: "0.5rem" }}>
                <PlusCircle size={18} /> Report Found
              </Link>
              <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginLeft: "var(--spacing-4)" }}>
                <div style={{ width: "2.25rem", height: "2.25rem", borderRadius: "var(--radius-full)", backgroundColor: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>
                  {session.user?.name?.charAt(0) || "U"}
                </div>
              </Link>
              <button onClick={() => signOut()} style={{ color: "var(--danger)", padding: "0.5rem" }} title="Logout">
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-outline">Log In</Link>
              <Link href="/register" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
