import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Search, MapPin, Calendar, Tag } from "lucide-react";

export default async function BrowsePage({ searchParams }: { searchParams: { [key: string]: string | undefined } }) {
  const type = searchParams.type || "";
  const category = searchParams.category || "";
  const search = searchParams.search || "";

  const where: any = { status: "OPEN" };
  if (type) where.type = type;
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { brand: { contains: search } },
      { location: { contains: search } }
    ];
  }

  const items = await prisma.item.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const categories = [
    "Electronics", "ID Cards", "Wallets", "Keys", 
    "Bags", "Books", "Clothing", "Accessories", "Other"
  ];

  return (
    <div className="container" style={{ padding: "var(--spacing-8) 0" }}>
      <div style={{ textAlign: "center", marginBottom: "var(--spacing-8)" }}>
        <h1 className="h1" style={{ color: "var(--primary)" }}>Browse Items</h1>
        <p className="text-muted">Search through reported lost and found items on campus.</p>
      </div>

      {/* Filters Form */}
      <form method="GET" action="/browse" className="card" style={{ padding: "var(--spacing-4)", marginBottom: "var(--spacing-8)", display: "flex", gap: "var(--spacing-4)", flexWrap: "wrap", alignItems: "flex-end" }}>
        
        <div style={{ flex: "1 1 200px" }}>
          <label className="form-label">Search</label>
          <div style={{ position: "relative" }}>
            <Search size={18} style={{ position: "absolute", left: "10px", top: "12px", color: "var(--text-secondary)" }} />
            <input type="text" name="search" defaultValue={search} className="input-field" style={{ paddingLeft: "35px" }} placeholder="Keywords..." />
          </div>
        </div>

        <div style={{ flex: "1 1 150px" }}>
          <label className="form-label">Type</label>
          <select name="type" defaultValue={type} className="input-field">
            <option value="">All Types</option>
            <option value="LOST">Lost Items</option>
            <option value="FOUND">Found Items</option>
          </select>
        </div>

        <div style={{ flex: "1 1 150px" }}>
          <label className="form-label">Category</label>
          <select name="category" defaultValue={category} className="input-field">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <button type="submit" className="btn btn-primary" style={{ padding: "var(--spacing-3) var(--spacing-6)" }}>Filter</button>
      </form>

      {/* Results Grid */}
      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "var(--spacing-16)", backgroundColor: "var(--surface)", borderRadius: "var(--radius-lg)", border: "1px dashed var(--border)" }}>
          <Search size={48} style={{ color: "var(--border)", margin: "0 auto var(--spacing-4)" }} />
          <h3 className="h3 text-muted">No items found</h3>
          <p className="text-muted">Try adjusting your search filters.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "var(--spacing-6)" }}>
          {items.map((item) => (
            <div key={item.id} className="card" style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ 
                height: "200px", 
                backgroundColor: "var(--border)", 
                backgroundImage: item.imageUrl ? `url(${item.imageUrl})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text-secondary)",
                position: "relative"
              }}>
                {!item.imageUrl && <span>No Image Available</span>}
                
                <span style={{ 
                  position: "absolute", top: "10px", right: "10px", 
                  backgroundColor: item.type === "LOST" ? "var(--primary)" : "var(--accent)", 
                  color: "white", padding: "4px 12px", borderRadius: "var(--radius-full)", fontSize: "0.875rem", fontWeight: "bold"
                }}>
                  {item.type}
                </span>
              </div>
              
              <div style={{ padding: "var(--spacing-4)", flex: 1, display: "flex", flexDirection: "column" }}>
                <h3 className="h3" style={{ marginBottom: "var(--spacing-2)", fontSize: "1.25rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</h3>
                
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "0.25rem" }}>
                  <Tag size={14} /> {item.category}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "0.25rem" }}>
                  <MapPin size={14} /> {item.location}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "var(--spacing-4)" }}>
                  <Calendar size={14} /> {new Date(item.date).toLocaleDateString()}
                </div>
                
                <div style={{ marginTop: "auto" }}>
                  <Link href={`/item/${item.id}`} className="btn btn-outline" style={{ width: "100%" }}>View Details</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
