"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ProjectData, SiteData } from "@/lib/schema";

interface DotMatrixFooterProps {
  site: SiteData;
  projects: ProjectData[];
}

interface DotPoint {
  x: number;
  y: number;
  hx: number;
  hy: number;
  vx: number;
  vy: number;
}

export function DotMatrixFooter({ site, projects }: DotMatrixFooterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [coords, setCoords] = useState({ x: "0000", y: "0000" });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;

    let pts: DotPoint[] = [];
    let W = 0;
    let H = 0;
    let base = "#6B6B73";
    let accent = "#D92D20";
    let mx = -9999;
    let my = -9999;
    let rafId = 0;
    let inView = false;
    let built = false;

    const readColors = () => {
      const cs = getComputedStyle(root);
      base = (cs.getPropertyValue("--muted") || "#6B6B73").trim();
      accent = (cs.getPropertyValue("--accent") || "#D92D20").trim();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = base;
      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.hx, p.hy, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = () => {
      if (!built) return;
      ctx.clearRect(0, 0, W, H);
      const R = 96;
      const R2 = R * R;
      for (const p of pts) {
        const dx = p.x - mx;
        const dy = p.y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2 && fine) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 2.4;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.vx += (p.hx - p.x) * 0.085;
        p.vy += (p.hy - p.y) * 0.085;
        p.vx *= 0.84;
        p.vy *= 0.84;
        p.x += p.vx;
        p.y += p.vy;
        const off = (p.x - p.hx) * (p.x - p.hx) + (p.y - p.hy) * (p.y - p.hy);
        ctx.fillStyle = off > 5 ? accent : base;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = inView ? window.requestAnimationFrame(draw) : 0;
    };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(rect.width));
      H = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d");
      if (!o) return;

      const fam = getComputedStyle(document.body).fontFamily;
      let size = H * 0.92;
      o.font = `700 ${size}px ${fam}`;
      while (o.measureText("RAKA").width > W * 0.94 && size > 12) {
        size -= 3;
        o.font = `700 ${size}px ${fam}`;
      }
      o.fillStyle = "#000";
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillText("RAKA", W / 2, H * 0.53);

      const data = o.getImageData(0, 0, W, H).data;
      const step = Math.max(4, Math.round(W / 215));
      let list: DotPoint[] = [];
      for (let y = step / 2; y < H; y += step) {
        for (let x = step / 2; x < W; x += step) {
          const idx = ((y | 0) * W + (x | 0)) * 4;
          if (data[idx + 3] > 120) {
            list.push({ x, y, hx: x, hy: y, vx: 0, vy: 0 });
          }
        }
      }
      if (list.length > 1800) {
        const k = Math.ceil(list.length / 1800);
        list = list.filter((_, i) => i % k === 0);
      }
      pts = list;
      built = true;
      readColors();
      if (reduce || !fine) drawStatic();
      else draw();
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!fine) return;
      const r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      setCoords({
        x: String(Math.round(mx)).padStart(4, "0"),
        y: String(Math.round(my)).padStart(4, "0"),
      });
      if (!rafId && inView && !reduce) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onLeave = () => {
      mx = -9999;
      my = -9999;
      if (!rafId && inView && !reduce) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    let mo: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      mo = new IntersectionObserver(
        (entries) => {
          for (const en of entries) {
            inView = en.isIntersecting;
            if (inView) {
              if (!built) build();
              else if (!reduce && fine) {
                stop();
                draw();
              }
            } else {
              stop();
            }
          }
        },
        { threshold: 0 }
      );
      mo.observe(canvas);
    } else {
      build();
    }

    const onVis = () => {
      if (document.hidden) stop();
      else if (inView && built && !reduce && fine) {
        stop();
        draw();
      }
    };

    const onTheme = () => {
      if (!built) return;
      readColors();
      if (reduce || !fine) drawStatic();
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (inView) {
          pts = [];
          built = false;
          build();
        }
      }, 180);
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("raka-theme-change", onTheme);
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      mo?.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("raka-theme-change", onTheme);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <a className="brand" href="#hero">
              <span className="orb" aria-hidden="true" />
              <b>{site.brandName}</b>
              <span className="mono">{site.brandDescriptor}</span>
            </a>
            <p>
              Arsitektur web, produk SaaS, infrastruktur digital, dan otomasi AI.
              Dibangun untuk digunakan, diukur, dan diiterasi secara berkelanjutan.
            </p>
          </div>

          <div className="fcol">
            <h4>Work</h4>
            <ul>
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="fcol">
            <h4>System</h4>
            <ul>
              <li>
                <a href="#method">Method</a>
              </li>
              <li>
                <a href="#philosophy">Manifesto</a>
              </li>
              <li>
                <a href="#about">Principles</a>
              </li>
              <li>
                <a href="#gap">The gap</a>
              </li>
            </ul>
          </div>

          <div className="fcol">
            <h4>Connect</h4>
            <ul>
              <li>
                <a href={`mailto:${site.contact.email}`}>Email</a>
              </li>
              <li>
                <a
                  href={site.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a href="#contact">Kontak</a>
              </li>
              <li>
                <Link href="/admin">Admin</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="foot-meta">
          <span>Raka.sys · Systems &amp; build</span>
          <span className="coords">
            <span>X {coords.x}</span>
            <span>Y {coords.y}</span>
          </span>
          <span className="coords">
            <span>© 2026</span>
            <a className="to-top" href="#hero">
              Kembali ke atas ↑
            </a>
          </span>
        </div>

        <div className="matrix-wrap">
          <canvas
            ref={canvasRef}
            className="matrix-canvas"
            aria-hidden="true"
          />
          <div className="matrix-cap">
            <span>Wordmark · dot matrix</span>
            <span>Medan kursor aktif di desktop</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
