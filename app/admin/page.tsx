import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { readPortfolio, sortProjects } from "@/lib/content";
import { fetchPortfolioWithSha } from "@/lib/github";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import "./admin.css";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin");
  }

  let projects = sortProjects(readPortfolio().projects);
  let sha = "";
  let source: "github" | "local" = "local";
  let initialError: string | null = null;

  try {
    const fetched = await fetchPortfolioWithSha();
    projects = sortProjects(fetched.data.projects);
    sha = fetched.sha;
    source = fetched.source;
  } catch (err) {
    initialError =
      err instanceof Error
        ? err.message
        : "Gagal mengambil status terbaru dari GitHub API";
  }

  return (
    <AdminDashboard
      initialProjects={projects}
      initialSha={sha}
      initialSource={source}
      initialError={initialError}
    />
  );
}
