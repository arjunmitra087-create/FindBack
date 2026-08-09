"use client";

import { useState } from "next";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";

export default function ItemForm({ type }: { type: "LOST" | "FOUND" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    category: "Electronics",
    brand: "",
    color: "",
    description: "",
    location: "",
    date: new Date().toISOString().split("T")[0],
    time: "",
    currentLocation: "", // Only for FOUND
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const categories = [
    "Electronics", "ID Cards", "Wallets", "Keys", 
    "Bags", "Books", "Clothing", "Accessories", "Other"
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = new FormData();
      data.append("type", type);
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });
      if (imageFile) {
        data.append("image", imageFile);
      }

      const res = await fetch("/api/items", {
        method: "POST",
        body: data,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to submit report");
      }

      // Success
      router.push("/dashboard?success=true");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card" style={{ padding: "var(--spacing-8)", maxWidth: "800px", margin: "0 auto" }}>
      {error && <div style={{ padding: "1rem", backgroundColor: "var(--danger)", color: "white", borderRadius: "var(--radius-md)", marginBottom: "var(--spacing-6)", textAlign: "center" }}>{error}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "var(--spacing-6)" }}>
        
        <div className="form-group">
          <label className="form-label" htmlFor="name">Item Name *</label>
          <input type="text" id="name" className="input-field" value={formData.name} onChange={handleChange} required placeholder="e.g., Black Sony Headphones" />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="category">Category *</label>
          <select id="category" className="input-field" value={formData.category} onChange={handleChange} required>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="brand">Brand (Optional)</label>
          <input type="text" id="brand" className="input-field" value={formData.brand} onChange={handleChange} placeholder="e.g., Apple, Sony" />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="color">Color (Optional)</label>
          <input type="text" id="color" className="input-field" value={formData.color} onChange={handleChange} placeholder="e.g., Matte Black" />
        </div>

        <div className="form-group" style={{ gridColumn: "1 / -1" }}>
          <label className="form-label" htmlFor="description">Detailed Description *</label>
          <textarea id="description" className="input-field" value={formData.description} onChange={handleChange} required rows={4} placeholder="Any identifying marks, scratches, or details..." />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="location">{type === "LOST" ? "Last Seen Location *" : "Found Location *"}</label>
          <input type="text" id="location" className="input-field" value={formData.location} onChange={handleChange} required placeholder="e.g., Main Library, 2nd Floor" />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="date">{type === "LOST" ? "Date Lost *" : "Date Found *"}</label>
          <input type="date" id="date" className="input-field" value={formData.date} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="time">Approximate Time (Optional)</label>
          <input type="time" id="time" className="input-field" value={formData.time} onChange={handleChange} />
        </div>

        {type === "FOUND" && (
          <div className="form-group" style={{ gridColumn: "1 / -1" }}>
            <label className="form-label" htmlFor="currentLocation">Where is the item currently kept? *</label>
            <input type="text" id="currentLocation" className="input-field" value={formData.currentLocation} onChange={handleChange} required placeholder="e.g., Campus Security Office, Desk 3" />
            <small className="text-muted" style={{ display: "block", marginTop: "4px" }}>Do not put your personal room/phone number. Keep it generic or use official campus drop-offs if possible.</small>
          </div>
        )}

        <div className="form-group" style={{ gridColumn: "1 / -1" }}>
          <label className="form-label">Upload Photo</label>
          <label style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "2px dashed var(--border)", borderRadius: "var(--radius-md)", padding: "var(--spacing-8)", cursor: "pointer", backgroundColor: "var(--background)" }}>
            <Camera size={32} style={{ color: "var(--text-secondary)", marginBottom: "var(--spacing-2)" }} />
            <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>Click to upload an image</span>
            <span className="text-muted" style={{ fontSize: "0.875rem", marginTop: "4px" }}>{imageFile ? imageFile.name : "JPEG, PNG up to 5MB"}</span>
            <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
          </label>
        </div>

      </div>

      <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "var(--spacing-6)", padding: "var(--spacing-3)", fontSize: "1.125rem" }} disabled={loading}>
        {loading ? "Submitting..." : `Submit ${type === "LOST" ? "Lost" : "Found"} Report`}
      </button>
    </form>
  );
}
