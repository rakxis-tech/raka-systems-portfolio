"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProjectData } from "@/lib/schema";

interface ProjectDetailProps {
  project: ProjectData;
  nextProject?: ProjectData;
}

export function ProjectDetail({ project, nextProject }: ProjectDetailProps) {
  const [activeId, setActiveId] = useState("s-1");
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const targets = project.sections
      .map((_, idx) => document.getElementById(`s-${idx + 1}`))
      .filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0 || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px" }
    );

    for (const t of targets) io.observe(t);
    return () => io.disconnect();
  }, [project.sections]);

  const primaryUrl = project.url || project.links[0]?.url;
  const primaryLabel = project.links[0]?.label || `Kunjungi ${project.title}`;
  const showImage = Boolean(project.cover?.src) && !imgFailed;
  const statusLabel =
    project.status === "live"
      ? "Live di produksi"
      : project.status === "beta"
      ? "Tahap beta"
      : project.status === "wip"
      ? "Sedang dikembangkan"
      : "Diarsipkan";

  return (
    <div className="page-detail">
      <div className="wrap">
        <p className="crumb mono">
          <Link href="/#work">← Kembali ke work</Link>
          <span className="sep">/</span>
          <span className="cur">{project.slug}</span>
        </p>

        <div className="phead">
          <div>
            <span className={`status ${project.status}`}>
              <i aria-hidden="true" />
              {statusLabel}
            </span>
            <h1>{project.title}</h1>
            <p className="sub">{project.subtitle}</p>
            <p className="sum">{project.summary}</p>
          </div>

          <div className="spec" aria-label="Metadata proyek">
            <div className="spec-row">
              <span className="spec-k">Status</span>
              <span className="spec-v">
                <span className={`badge ${project.status}`}>
                  <i aria-hidden="true" />
                  {project.status.toUpperCase()}
                </span>
              </span>
            </div>
            <div className="spec-row">
              <span className="spec-k">Role</span>
              <span className="spec-v">{project.role.join(" · ")}</span>
            </div>
            <div className="spec-row">
              <span className="spec-k">Stack</span>
              <span className="spec-v">{project.stack.join(" · ")}</span>
            </div>
            <div className="spec-row">
              <span className="spec-k">Tags</span>
              <span className="spec-v">
                {project.tags.map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </span>
            </div>
            {primaryUrl && (
              <div className="spec-row">
                <span className="spec-k">Live URL</span>
                <span className="spec-v">
                  <a
                    className="spec-link"
                    href={primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {primaryLabel}
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      aria-hidden="true"
                    >
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </a>
                </span>
              </div>
            )}
            <div className="spec-row">
              <span className="spec-k">Index</span>
              <span className="spec-v mono">
                #{String(project.order).padStart(2, "0")} · schema v2
              </span>
            </div>
          </div>
        </div>

        {showImage && project.cover ? (
          <div className="cover-frame">
            <div className="cover-frame-head">
              <span>Live production capture · {primaryUrl || project.slug}</span>
              <span>{project.categoryLabel || project.slug}</span>
            </div>
            <div className="cover-frame-body">
              <Image
                src={project.cover.src}
                alt={project.cover.alt}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                onError={() => setImgFailed(true)}
              />
            </div>
          </div>
        ) : (
          <div
            className={`cover-fallback v-${project.themeVariant}`}
            role="img"
            aria-label={`Visual arsitektural ${project.title}`}
          >
            <div className="poster-bot" style={{ color: "var(--pmuted)" }}>
              <span>{project.categoryLabel || project.slug}</span>
              <span>
                {project.slug} · {project.status}
              </span>
            </div>
            <div className="cv-word">{project.mark || project.title}</div>
            <div className="poster-bot" style={{ color: "var(--pmuted)" }}>
              <span>{project.title}</span>
              <span>Architectural fallback · schema v2</span>
            </div>
          </div>
        )}

        <div className="pbody-detail">
          <aside className="toc" aria-label="Daftar isi">
            <p className="toc-k">Contents</p>
            <ul>
              {project.sections.map((sec, idx) => {
                const id = `s-${idx + 1}`;
                return (
                  <li key={sec.key}>
                    <a
                      href={`#${id}`}
                      className={activeId === id ? "active" : undefined}
                    >
                      <span>{String(idx + 1).padStart(2, "0")}</span>
                      {sec.title}
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="toc-actions">
              {primaryUrl && (
                <a href={primaryUrl} target="_blank" rel="noopener noreferrer">
                  Buka situs live{" "}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </a>
              )}
              <Link href="/#contact">
                Diskusikan sistem ini{" "}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          </aside>

          <div>
            <div className="sections-detail">
              {project.sections.map((sec, idx) => (
                <article
                  key={sec.key}
                  className="sec-item"
                  id={`s-${idx + 1}`}
                >
                  <div className="sec-k">
                    <em>—</em> Section {String(idx + 1).padStart(2, "0")}
                  </div>
                  <h2>{sec.title}</h2>
                  {sec.body.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                </article>
              ))}
            </div>

            <div className="stack-band">
              <span className="sb-k">Primary stack</span>
              <span className="sb-list">
                {project.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </span>
            </div>

            {nextProject && nextProject.slug !== project.slug && (
              <div className="related">
                <div>
                  <p className="rk">
                    Berikutnya ·{" "}
                    {nextProject.categoryLabel || nextProject.slug}
                  </p>
                  <p className="rt">{nextProject.title}</p>
                </div>
                <Link className="next" href={`/projects/${nextProject.slug}`}>
                  Buka {nextProject.title}{" "}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
