"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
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
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const cardRef = useRef<HTMLDivElement>(null);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 260, damping: 24 });
  const sry = useSpring(ry, { stiffness: 260, damping: 24 });

  const showImage = Boolean(project.cover?.src) && !imgFailed;
  const variantClass = `v-${project.themeVariant}`;
  const statusClass =
    project.status === "wip" || project.status === "beta" ? "is-wip" : "";
  const categoryLabel =
    project.categoryLabel || `${String(project.order).padStart(2, "0")} / System`;
  const host = formatHost(project.url) || project.slug;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x: px, y: py, active: true });

    const normX = (px / 100 - 0.5) * 2;
    const normY = (py / 100 - 0.5) * 2;
    rx.set(-normY * 2.5);
    ry.set(normX * 2.5);
  };

  const handleMouseLeave = () => {
    setSpot((s) => ({ ...s, active: false }));
    rx.set(0);
    ry.set(0);
  };

  const content = (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        flex: 1,
        rotateX: srx,
        rotateY: sry,
        transformPerspective: 900,
      }}
    >
      {spot.active && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 3,
            pointerEvents: "none",
            background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(217, 45, 32, 0.08), transparent 70%)`,
          }}
        />
      )}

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
          <div className="poster-word">{project.mark || project.title}</div>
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
            Lihat detail{" "}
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
    </motion.div>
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
      className={`pcard ${variantClass} ${statusClass}`.trim()}
      href={`/projects/${project.slug}`}
    >
      {content}
    </Link>
  );
}
