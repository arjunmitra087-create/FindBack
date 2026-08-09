import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Users, PackageSearch, HeartHandshake, ShieldCheck } from "lucide-react";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  
  // For the hackathon demo, we'll just check if they are logged in.
  // In reality, we'd check session.user.role === "ADMIN"
  if (!session?.user) {
    redirect("/login");
  }

  const [
    totalUsers,
    lostCount,
    foundCount,
    recoveredCount,
    pendingClaims
  ] = await Promise.all([
    prisma.user.count(),
    prisma.item.count({ where: { type: "LOST" } }),
    prisma.item.count({ where: { type: "FOUND" } }),
    prisma.item.count({ where: { status: "VERIFIED" } }), // or RETURNED
    prisma.claim.count({ where: { status: "PENDING" } })
  ]);

  const recentItems = await prisma.item.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } }
  });

  return (
    <div className="container" style={{ padding: "var(--spacing-8) 0" }}>
      <h1 className="h1" style={{ marginBottom: "var(--spacing-8)", color: "var(--primary)" }}>Admin Dashboard</h1>
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--spacing-6)", marginBottom: "var(--spacing-12)" }}>
        
        <div className="card" style={{ padding: "var(--spacing-6)", display: "flex", alignItems: "center", gap: "var(--spacing-4)" }}>
          <div style={{ padding: "var(--spacing-4)", backgroundColor: "rgba(79, 70, 229, 0.1)", borderRadius: "var(--radius-full)", color: "var(--primary)" }}>
            <Users size={32} />
          </div>
          <div>
            <div className="text-muted" style={{ fontWeight: 500 }}>Total Users</div>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{totalUsers}</div>
          </div>
        </div>

        <div className="card" style={{ padding: "var(--spacing-6)", display: "flex", alignItems: "center", gap: "var(--spacing-4)" }}>
          <div style={{ padding: "var(--spacing-4)", backgroundColor: "rgba(249, 115, 22, 0.1)", borderRadius: "var(--radius-full)", color: "var(--accent)" }}>
            <PackageSearch size={32} />
          </div>
          <div>
            <div className="text-muted" style={{ fontWeight: 500 }}>Lost Reports</div>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{lostCount}</div>
          </div>
        </div>

        <div className="card" style={{ padding: "var(--spacing-6)", display: "flex", alignItems: "center", gap: "var(--spacing-4)" }}>
          <div style={{ padding: "var(--spacing-4)", backgroundColor: "rgba(34, 197, 94, 0.1)", borderRadius: "var(--radius-full)", color: "var(--success)" }}>
            <HeartHandshake size={32} />
          </div>
          <div>
            <div className="text-muted" style={{ fontWeight: 500 }}>Found Reports</div>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{foundCount}</div>
          </div>
        </div>

        <div className="card" style={{ padding: "var(--spacing-6)", display: "flex", alignItems: "center", gap: "var(--spacing-4)" }}>
          <div style={{ padding: "var(--spacing-4)", backgroundColor: "rgba(245, 158, 11, 0.1)", borderRadius: "var(--radius-full)", color: "var(--warning)" }}>
            <ShieldCheck size={32} />
          </div>
          <div>
            <div className="text-muted" style={{ fontWeight: 500 }}>Pending Claims</div>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{pendingClaims}</div>
          </div>
        </div>

      </div>

      <h2 className="h2" style={{ marginBottom: "var(--spacing-4)" }}>Recent Reports</h2>
      <div className="card" style={{ overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ backgroundColor: "var(--background)", borderBottom: "1px solid var(--border)" }}>
              <th style={{ padding: "var(--spacing-4)" }}>Item Name</th>
              <th style={{ padding: "var(--spacing-4)" }}>Type</th>
              <th style={{ padding: "var(--spacing-4)" }}>Category</th>
              <th style={{ padding: "var(--spacing-4)" }}>Status</th>
              <th style={{ padding: "var(--spacing-4)" }}>Reporter</th>
            </tr>
          </thead>
          <tbody>
            {recentItems.map(item => (
              <tr key={item.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "var(--spacing-4)", fontWeight: 500 }}>{item.name}</td>
                <td style={{ padding: "var(--spacing-4)", color: item.type === "LOST" ? "var(--primary)" : "var(--accent)", fontWeight: "bold" }}>{item.type}</td>
                <td style={{ padding: "var(--spacing-4)" }}>{item.category}</td>
                <td style={{ padding: "var(--spacing-4)" }}>{item.status}</td>
                <td style={{ padding: "var(--spacing-4)" }}>{item.user.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
