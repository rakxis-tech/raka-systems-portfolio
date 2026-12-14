import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProjectBySlug,
  getPublishedProjects,
  readPortfolio,
} from "@/lib/content";
import { ProjectDetailNav } from "@/components/nav/ProjectDetailNav";
import { ProjectDetail } from "@/components/showcase/ProjectDetail";

export function generateStaticParams() {
  const projects = getPublishedProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return {
      title: "Proyek tidak ditemukan",
    };
  }
  return {
    title: `${project.title} — Spec Sheet`,
    description: project.summary,
    openGraph: {
      title: `${project.title} · Raka Systems & Build`,
      description: project.summary,
      images: project.cover?.src ? [{ url: project.cover.src }] : undefined,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = readPortfolio();
  const projects = getPublishedProjects(portfolio);
  const idx = projects.findIndex((p) => p.slug === slug.toLowerCase());

  if (idx < 0) {
    notFound();
  }

  const project = projects[idx];
  const nextProject =
    projects.length > 1 ? projects[(idx + 1) % projects.length] : undefined;

  return (
    <>
      <ProjectDetailNav
        brandName={portfolio.site.brandName}
        brandDescriptor={portfolio.site.brandDescriptor}
      />
      <main id="content">
        <ProjectDetail project={project} nextProject={nextProject} />
      </main>
      <footer
        style={{
          borderTop: "1px solid var(--border)",
          paddingBlock: "26px",
          marginTop: "clamp(48px, 7vw, 90px)",
        }}
      >
        <div
          className="wrap mono"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
            fontSize: "9.5px",
            letterSpacing: "0.09em",
            textTransform: "uppercase",
            color: "var(--muted)",
          }}
        >
          <span>Raka.sys · Systems &amp; build · © 2026</span>
          <span style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
            <Link href="/#work">Semua proyek</Link>
            <Link href="/#contact">Kontak</Link>
            <a
              href={portfolio.site.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
