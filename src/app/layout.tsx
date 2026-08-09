import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "LostLink – Smart Campus Lost & Found",
  description: "Report and find lost items on campus with our smart matching system.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Navbar />
            <main style={{ flex: 1 }}>{children}</main>
            <footer style={{ backgroundColor: "var(--surface)", borderTop: "1px solid var(--border)", padding: "var(--spacing-6)", textAlign: "center", color: "var(--text-secondary)" }}>
              <p>&copy; {new Date().getFullYear()} LostLink. All rights reserved.</p>
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
