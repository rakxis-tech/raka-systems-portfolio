"use client";

import { useEffect, useRef } from "react";

interface TelemetryOrbProps {
  artifactCount: number;
}

export function TelemetryOrb({ artifactCount }: TelemetryOrbProps) {
  const teleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tele = teleRef.current;
    const hero = tele?.closest("section");
    if (!tele || !hero) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;

    let raf = 0;
    let px = 0;
    let py = 0;

    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width - 0.5) * 2;
      py = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          tele.style.setProperty("--px", px.toFixed(3));
          tele.style.setProperty("--py", py.toFixed(3));
          raf = 0;
        });
      }
    };

    hero.addEventListener("pointermove", onMove);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hero-visual" aria-label="Status telemetri sistem">
      <div className="tele" ref={teleRef}>
        <div className="disc" aria-hidden="true">
          <span className="ring r1" />
          <span className="ring r2" />
          <span className="ring r3" />
          <span className="ticks" />
          <span className="ring-dash" />
          <span className="axis x" />
          <span className="axis y" />
          <span className="core" />
        </div>
        <div className="callout c1">
          <div className="cl-k">Focus</div>
          <div className="cl-v">Web apps, SaaS &amp; AI pipelines</div>
        </div>
        <div className="callout c2">
          <div className="cl-k">Active stack</div>
          <div className="cl-v">Next.js · TypeScript · GitOps · AI Agents</div>
        </div>
        <div className="callout c3">
          <div className="cl-k">Live artifacts</div>
          <div className="cl-v">{artifactCount} systems active in production</div>
        </div>
      </div>
      <span className="status-pill">
        <i aria-hidden="true" />
        System online · Cirebon, ID
      </span>
    </div>
  );
}
