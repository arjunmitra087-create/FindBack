import ItemForm from "@/components/ItemForm";

export default function ReportLostPage() {
  return (
    <div className="container" style={{ padding: "var(--spacing-8) 0" }}>
      <div style={{ textAlign: "center", marginBottom: "var(--spacing-8)" }}>
        <h1 className="h1" style={{ color: "var(--primary)", marginBottom: "var(--spacing-2)" }}>Report a Lost Item</h1>
        <p className="text-muted text-lg">Provide as much detail as possible to help our smart matching system find it.</p>
      </div>
      
      <ItemForm type="LOST" />
    </div>
  );
}
