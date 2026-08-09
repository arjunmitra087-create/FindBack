import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { MapPin, Calendar, Clock, Tag, User, ShieldAlert, ArrowLeft } from "lucide-react";

export default async function ItemDetailsPage({ params }: { params: { id: string } }) {
  const item = await prisma.item.findUnique({
    where: { id: params.id },
    include: { user: { select: { name: true } } }
  });

  if (!item) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  const isOwner = session?.user?.id === item.userId;

  return (
    <div className="container" style={{ padding: "var(--spacing-8) 0" }}>
      <Link href="/browse" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", marginBottom: "var(--spacing-6)", fontWeight: 500 }}>
        <ArrowLeft size={20} /> Back to Browse
      </Link>
      
      <div className="card" style={{ display: "flex", flexDirection: "column", md: { flexDirection: "row" }, overflow: "hidden" }}>
        
        {/* Left Side: Image */}
        <div style={{ flex: "1 1 50%", backgroundColor: "var(--border)", minHeight: "400px", position: "relative", backgroundImage: item.imageUrl ? `url(${item.imageUrl})` : "none", backgroundSize: "cover", backgroundPosition: "center", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {!item.imageUrl && <span style={{ color: "var(--text-secondary)" }}>No Image Available</span>}
          <span style={{ 
            position: "absolute", top: "20px", left: "20px", 
            backgroundColor: item.type === "LOST" ? "var(--primary)" : "var(--accent)", 
            color: "white", padding: "6px 16px", borderRadius: "var(--radius-full)", fontSize: "1rem", fontWeight: "bold"
          }}>
            {item.type}
          </span>
          <span style={{ 
            position: "absolute", top: "20px", right: "20px", 
            backgroundColor: item.status === "OPEN" ? "var(--success)" : "var(--warning)", 
            color: "white", padding: "6px 16px", borderRadius: "var(--radius-full)", fontSize: "1rem", fontWeight: "bold"
          }}>
            {item.status.replace("_", " ")}
          </span>
        </div>

        {/* Right Side: Details */}
        <div style={{ flex: "1 1 50%", padding: "var(--spacing-8)", display: "flex", flexDirection: "column" }}>
          <h1 className="h1" style={{ marginBottom: "var(--spacing-4)" }}>{item.name}</h1>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--spacing-4)", marginBottom: "var(--spacing-6)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)" }}>
              <Tag size={18} /> <strong>Category:</strong> {item.category}
            </div>
            {item.brand && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)" }}>
                <Tag size={18} /> <strong>Brand:</strong> {item.brand}
              </div>
            )}
            {item.color && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)" }}>
                <div style={{ width: "16px", height: "16px", borderRadius: "50%", backgroundColor: item.color, border: "1px solid var(--border)" }} />
                <strong>Color:</strong> {item.color}
              </div>
            )}
          </div>

          <div style={{ marginBottom: "var(--spacing-6)" }}>
            <h3 className="h3" style={{ marginBottom: "var(--spacing-2)" }}>Description</h3>
            <p className="text-muted" style={{ whiteSpace: "pre-wrap" }}>{item.description}</p>
          </div>

          <div style={{ backgroundColor: "var(--background)", padding: "var(--spacing-4)", borderRadius: "var(--radius-md)", marginBottom: "var(--spacing-6)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
              <MapPin size={18} className="text-muted" /> <strong>{item.type === "LOST" ? "Lost at:" : "Found at:"}</strong> {item.location}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
              <Calendar size={18} className="text-muted" /> <strong>Date:</strong> {new Date(item.date).toLocaleDateString()}
            </div>
            {item.time && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Clock size={18} className="text-muted" /> <strong>Time:</strong> {item.time}
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", marginBottom: "var(--spacing-8)", fontSize: "0.875rem" }}>
            <ShieldAlert size={16} /> <strong>Report ID:</strong> {item.id.split("-")[0].toUpperCase()} • Reported by {item.user.name}
          </div>

          <div style={{ marginTop: "auto" }}>
            {isOwner ? (
              <Link href={`/dashboard`} className="btn btn-outline" style={{ width: "100%", padding: "var(--spacing-3)" }}>Manage in Dashboard</Link>
            ) : item.status === "OPEN" ? (
              <Link href={`/item/${item.id}/claim`} className={`btn ${item.type === "LOST" ? "btn-primary" : "btn-accent"}`} style={{ width: "100%", padding: "var(--spacing-3)", fontSize: "1.125rem" }}>
                {item.type === "LOST" ? "I found this item" : "I think this is mine"}
              </Link>
            ) : (
              <button className="btn btn-outline" style={{ width: "100%", padding: "var(--spacing-3)", cursor: "not-allowed" }} disabled>
                This item is currently {item.status.replace("_", " ")}
              </button>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
}
