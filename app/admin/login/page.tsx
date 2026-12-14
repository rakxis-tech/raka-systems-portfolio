import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { ThemeToggleButton } from "@/components/nav/ThemeToggleButton";
import "../admin.css";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getAdminSession();
  const params = await searchParams;
  const nextPath = params.next || "/admin";

  if (session) {
    redirect("/admin");
  }

  return (
    <main id="content" className="login-wrap">
      <div className="login-card">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span className="eyebrow">
            <i aria-hidden="true" />
            Admin Gate
          </span>
          <ThemeToggleButton className="detail-icon-btn" />
        </div>

        <h1
          style={{
            marginTop: "16px",
            fontSize: "24px",
            letterSpacing: "-0.025em",
          }}
        >
          Panel Manajemen Konten
        </h1>
        <p style={{ marginTop: "8px", fontSize: "13.5px", color: "var(--muted)" }}>
          Autentikasi diperlukan untuk mengelola data proyek pada{" "}
          <span className="mono">content/portfolio.json</span>.
        </p>

        <AdminLoginForm nextPath={nextPath} />

        <div
          style={{
            marginTop: "20px",
            paddingTop: "16px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            fontSize: "12px",
            color: "var(--muted)",
          }}
        >
          <Link href="/">← Kembali ke situs publik</Link>
          <span className="mono">TTL 8H · JWT</span>
        </div>
      </div>
    </main>
  );
}
