import type { ProjectData } from "@/lib/schema";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCard } from "@/components/showcase/ProjectCard";

interface ShowcaseGridProps {
  projects: ProjectData[];
}

export function ShowcaseGrid({ projects }: ShowcaseGridProps) {
  const countLabel = String(projects.length).padStart(2, "0");

  return (
    <section className="work" id="work" data-nav="Work" data-nav-idx="05">
      <div className="wrap">
        <Reveal className="sec-head">
          <div>
            <p className="eyebrow">
              <i aria-hidden="true" />
              Selected work · {countLabel} artifacts
            </p>
            <h2 className="h2" style={{ marginTop: "20px" }}>
              Sistem yang aktif berjalan di produksi.
            </h2>
          </div>
          <p className="lead">
            Bukan studi kasus fiktif. Seluruh proyek berikut merupakan produk,
            platform, dan infrastruktur operasional nyata yang saya rancang atau
            kelola langsung.
          </p>
        </Reveal>

        {projects.length === 0 ? (
          <div
            style={{
              padding: "48px 24px",
              border: "1px solid var(--border)",
              borderRadius: "20px",
              background: "var(--surface)",
              textAlign: "center",
              color: "var(--muted)",
            }}
          >
            Belum ada proyek yang dipublikasikan.
          </div>
        ) : (
          <div className="work-grid">
            {projects.map((project) => (
              <Reveal key={project.slug}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
