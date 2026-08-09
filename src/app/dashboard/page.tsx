import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Bell, Package, CheckCircle, Clock, ShieldCheck, AlertCircle } from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;

  // Fetch everything in parallel
  const [items, claimsOnMyItems, myClaims, notifications, matches] = await Promise.all([
    prisma.item.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.claim.findMany({ 
      where: { item: { userId } }, 
      include: { item: true, user: { select: { name: true, email: true, phone: true } } },
      orderBy: { createdAt: "desc" } 
    }),
    prisma.claim.findMany({ 
      where: { userId }, 
      include: { item: true },
      orderBy: { createdAt: "desc" } 
    }),
    prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.match.findMany({
      where: {
        OR: [
          { lostItem: { userId } },
          { foundItem: { userId } }
        ]
      },
      include: {
        lostItem: true,
        foundItem: true
      },
      orderBy: { createdAt: "desc" }
    })
  ]);

  const lostItems = items.filter(i => i.type === "LOST");
  const foundItems = items.filter(i => i.type === "FOUND");
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="container" style={{ padding: "var(--spacing-8) 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--spacing-8)" }}>
        <div>
          <h1 className="h1" style={{ color: "var(--primary)" }}>Welcome, {session.user.name}</h1>
          <p className="text-muted text-lg">Manage your reports, claims, and matches.</p>
        </div>
        
        <div style={{ display: "flex", gap: "var(--spacing-4)" }}>
          <Link href="/report/lost" className="btn btn-primary">Report Lost</Link>
          <Link href="/report/found" className="btn btn-accent">Report Found</Link>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr", lg: { gridTemplateColumns: "2fr 1fr" }, gap: "var(--spacing-8)" }}>
        
        {/* Left Column: Reports and Claims */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-8)" }}>
          
          {/* Matches Section */}
          {matches.length > 0 && (
            <section className="card" style={{ padding: "var(--spacing-6)", borderLeft: "4px solid var(--accent)" }}>
              <h2 className="h2" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "var(--spacing-4)" }}>
                <Zap className="text-accent" /> Smart Matches ({matches.length})
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
                {matches.map(match => {
                  const myItem = match.lostItem.userId === userId ? match.lostItem : match.foundItem;
                  const otherItem = match.lostItem.userId === userId ? match.foundItem : match.lostItem;
                  return (
                    <div key={match.id} style={{ padding: "var(--spacing-4)", backgroundColor: "var(--background)", borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                        <strong style={{ color: "var(--primary)" }}>{match.score}% Match!</strong>
                        <span className="text-muted" style={{ fontSize: "0.875rem" }}>{new Date(match.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p style={{ marginBottom: "0.5rem" }}>Your <strong>{myItem.name}</strong> matched with <strong>{otherItem.name}</strong>.</p>
                      <p className="text-muted" style={{ fontSize: "0.875rem", marginBottom: "1rem" }}>Reason: {match.reason}</p>
                      <Link href={`/item/${otherItem.id}`} className="btn btn-outline btn-sm">View Match Details</Link>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Claims on My Items */}
          <section className="card" style={{ padding: "var(--spacing-6)" }}>
            <h2 className="h2" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "var(--spacing-4)" }}>
              <ShieldCheck /> Claims on My Items ({claimsOnMyItems.length})
            </h2>
            
            {claimsOnMyItems.length === 0 ? (
              <p className="text-muted">No one has claimed your reported items yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
                {claimsOnMyItems.map(claim => (
                  <div key={claim.id} style={{ padding: "var(--spacing-4)", backgroundColor: "var(--background)", borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
                      <strong>Claim on: {claim.item.name}</strong>
                      <span style={{ 
                        backgroundColor: claim.status === "PENDING" ? "var(--warning)" : claim.status === "APPROVED" ? "var(--success)" : "var(--danger)", 
                        color: "white", padding: "2px 8px", borderRadius: "var(--radius-sm)", fontSize: "0.75rem", fontWeight: "bold"
                      }}>
                        {claim.status}
                      </span>
                    </div>
                    
                    <div style={{ marginBottom: "1rem" }}>
                      <p className="text-muted" style={{ fontSize: "0.875rem", marginBottom: "0.5rem" }}>Claimant Answers:</p>
                      <pre style={{ backgroundColor: "var(--surface)", padding: "0.5rem", borderRadius: "var(--radius-sm)", fontSize: "0.875rem", whiteSpace: "pre-wrap", border: "1px solid var(--border)" }}>
                        {(() => {
                          try {
                            const ans = JSON.parse(claim.answers);
                            return `Marks: ${ans.marks}\nContents: ${ans.contents}\nModel: ${ans.model}\nHidden Details: ${ans.hidden}`;
                          } catch {
                            return claim.answers;
                          }
                        })()}
                      </pre>
                    </div>

                    {claim.status === "PENDING" && (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <form method="POST" action={`/api/claims/${claim.id}/approve`} style={{ flex: 1 }}>
                          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Approve & Reveal Contact</button>
                        </form>
                        <form method="POST" action={`/api/claims/${claim.id}/reject`} style={{ flex: 1 }}>
                          <button type="submit" className="btn btn-outline" style={{ width: "100%", color: "var(--danger)", borderColor: "var(--danger)" }}>Reject</button>
                        </form>
                      </div>
                    )}

                    {claim.status === "APPROVED" && (
                      <div style={{ padding: "var(--spacing-3)", backgroundColor: "rgba(34, 197, 94, 0.1)", borderRadius: "var(--radius-md)", marginTop: "0.5rem" }}>
                        <p style={{ color: "var(--success)", fontWeight: "bold", marginBottom: "0.5rem" }}>Contact Details Revealed:</p>
                        <p>Name: {claim.user.name}</p>
                        <p>Email: <a href={`mailto:${claim.user.email}`}>{claim.user.email}</a></p>
                        {claim.user.phone && <p>Phone: {claim.user.phone}</p>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* My Items Grid */}
          <section className="card" style={{ padding: "var(--spacing-6)" }}>
            <h2 className="h2" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "var(--spacing-4)" }}>
              <Package /> My Reports ({items.length})
            </h2>
            
            {items.length === 0 ? (
              <p className="text-muted">You haven't reported any items yet.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "var(--spacing-4)" }}>
                {items.map(item => (
                  <Link key={item.id} href={`/item/${item.id}`} style={{ display: "block", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", overflow: "hidden", transition: "transform 0.2s" }}>
                    <div style={{ padding: "var(--spacing-3)", borderBottom: "1px solid var(--border)", backgroundColor: "var(--surface)", display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontWeight: 500 }}>{item.name}</span>
                      <span style={{ color: item.type === "LOST" ? "var(--primary)" : "var(--accent)", fontSize: "0.875rem", fontWeight: "bold" }}>{item.type}</span>
                    </div>
                    <div style={{ padding: "var(--spacing-3)", backgroundColor: "var(--background)" }}>
                      <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>Status: <strong>{item.status.replace("_", " ")}</strong></div>
                      <div style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>{new Date(item.createdAt).toLocaleDateString()}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Notifications and My Claims */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-8)" }}>
          
          <section className="card" style={{ padding: "var(--spacing-6)" }}>
            <h2 className="h2" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "var(--spacing-4)", position: "relative" }}>
              <Bell /> Notifications
              {unreadCount > 0 && (
                <span style={{ backgroundColor: "var(--danger)", color: "white", padding: "2px 8px", borderRadius: "var(--radius-full)", fontSize: "0.875rem", marginLeft: "auto" }}>
                  {unreadCount} New
                </span>
              )}
            </h2>
            
            {notifications.length === 0 ? (
              <p className="text-muted">No notifications yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {notifications.map(notif => (
                  <div key={notif.id} style={{ padding: "var(--spacing-3)", backgroundColor: notif.isRead ? "var(--background)" : "rgba(79, 70, 229, 0.05)", borderRadius: "var(--radius-md)", border: `1px solid ${notif.isRead ? "var(--border)" : "var(--primary)"}` }}>
                    <p style={{ fontSize: "0.875rem", marginBottom: "0.25rem", fontWeight: notif.isRead ? 400 : 600 }}>{notif.message}</p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className="text-muted" style={{ fontSize: "0.75rem" }}>{new Date(notif.createdAt).toLocaleDateString()}</span>
                      {notif.link && <Link href={notif.link} style={{ fontSize: "0.75rem", color: "var(--primary)", fontWeight: 500 }}>View</Link>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card" style={{ padding: "var(--spacing-6)" }}>
            <h2 className="h2" style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "var(--spacing-4)" }}>
              <Clock /> My Pending Claims ({myClaims.length})
            </h2>
            
            {myClaims.length === 0 ? (
              <p className="text-muted">You haven't made any claims.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)" }}>
                {myClaims.map(claim => (
                  <div key={claim.id} style={{ padding: "var(--spacing-3)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                      <strong style={{ fontSize: "0.875rem" }}>{claim.item.name}</strong>
                      <span style={{ 
                        backgroundColor: claim.status === "PENDING" ? "var(--warning)" : claim.status === "APPROVED" ? "var(--success)" : "var(--danger)", 
                        color: "white", padding: "2px 6px", borderRadius: "var(--radius-sm)", fontSize: "0.7rem", fontWeight: "bold"
                      }}>
                        {claim.status}
                      </span>
                    </div>
                    {claim.status === "APPROVED" && (
                      <p style={{ fontSize: "0.75rem", color: "var(--success)" }}>The owner has approved your claim! They will contact you shortly.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}
