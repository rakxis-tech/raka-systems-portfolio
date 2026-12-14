"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { ProjectData } from "@/lib/schema";

interface ProjectCardProps {
  project: ProjectData;
  disableLink?: boolean;
}

function formatHost(url?: string): string {
  if (!url) return "";
  try {
    const u = new URL(url);
    return `${u.hostname}${u.pathname !== "/" ? u.pathname : ""}`.replace(
      /\/$/,
      ""
    );
  } catch {
    return url;
  }
}

export function ProjectCard({ project, disableLink = false }: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(project.cover?.src) && !imgFailed;
  const variantClass = `v-${project.themeVariant}`;
  const statusClass = project.status === "wip" || project.status === "beta" ? "is-wip" : "";
  const categoryLabel =
    project.categoryLabel || `${String(project.order).padStart(2, "0")} / System`;
  const host = formatHost(project.url) || project.slug;

  const content = (
    <>
      <div className="poster">
        {showImage && project.cover ? (
          <>
            <div className="poster-media">
              <Image
                src={project.cover.src}
                alt={project.cover.alt}
                fill
                sizes="(max-width: 920px) 100vw, 50vw"
                onError={() => setImgFailed(true)}
              />
            </div>
            <div className="poster-scrim" aria-hidden="true" />
          </>
        ) : null}

        <div className="poster-bar">
          <span>{categoryLabel}</span>
          <span className="pm">
            <i aria-hidden="true" />
            {project.status}
          </span>
        </div>

        {!showImage && (
          <div className="poster-word">
            {project.mark || project.title}
          </div>
        )}

        <div className="poster-bot">
          <span>{host}</span>
          <span aria-hidden="true">↗</span>
        </div>
      </div>

      <div className="pbody-card">
        <div className="pmeta">
          <span className={`badge ${project.status}`}>
            <i aria-hidden="true" />
            {project.status}
          </span>
          {project.featured && (
            <span className="feat">
              <i aria-hidden="true" />
              Featured
            </span>
          )}
        </div>

        <h3>{project.title}</h3>
        <p className="psub">{project.subtitle}</p>
        <p className="psum">{project.summary}</p>

        <div className="ptags">
          {project.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>

        <div className="pfoot">
          <span>{project.role.slice(0, 2).join(" · ")}</span>
          <span className="go">
            Studi kasus{" "}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </span>
        </div>
      </div>
    </>
  );

  if (disableLink) {
    return (
      <div className={`pcard ${variantClass} ${statusClass}`.trim()}>
        {content}
      </div>
    );
  }

  return (
    <Link
      className={`pcard ${variantClass} ${statusClass} reveal`.trim()}
      href={`/projects/${project.slug}`}
    >
      {content}
    </Link>
  );
}
