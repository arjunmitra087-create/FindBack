import ItemForm from "@/components/ItemForm";

export default function ReportFoundPage() {
  return (
    <div className="container" style={{ padding: "var(--spacing-8) 0" }}>
      <div style={{ textAlign: "center", marginBottom: "var(--spacing-8)" }}>
        <h1 className="h1" style={{ color: "var(--accent)", marginBottom: "var(--spacing-2)" }}>Report a Found Item</h1>
        <p className="text-muted text-lg">Thank you for being honest! Fill out the details below to help us locate the owner.</p>
      </div>
      
      <ItemForm type="FOUND" />
    </div>
  );
}
