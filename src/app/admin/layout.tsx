import type { Metadata } from "next";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: "Admin | NEXUS",
  description: "Admin area for managing NEXUS portfolio content.",
  robots: { index: false, follow: false },
};

// Static shell: it never reads the session. Every page keeps its own requireAdmin() and <Suspense>.
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="dark min-h-screen" style={{ background: "var(--background)", color: "var(--foreground)" }}>
      <AdminSidebar />
      <div id="main-content" className="min-h-screen pt-14 md:pl-64 md:pt-0">{children}</div>
    </div>
  );
}