"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vy: number;
  ph: number;
  red: boolean;
}

export function ExecutionGapSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const gc = canvasRef.current;
    if (!gc) return;
    const gx = gc.getContext("2d");
    if (!gx) return;

    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gW = 0;
    let gH = 0;
    let parts: Particle[] = [];
    let gRaf = 0;
    let gIn = false;

    const gapColors = () => {
      const cs = getComputedStyle(root);
      return {
        base: (cs.getPropertyValue("--fg") || "#111113").trim(),
        accent: (cs.getPropertyValue("--accent") || "#D92D20").trim(),
      };
    };

    const drawStatic = () => {
      const c = gapColors();
      gx.clearRect(0, 0, gW, gH);
      gx.globalAlpha = 0.35;
      gx.fillStyle = c.base;
      for (const p of parts) {
        gx.beginPath();
        gx.arc(p.x, p.y, 1, 0, Math.PI * 2);
        gx.fill();
      }
      gx.globalAlpha = 1;
    };

    const build = () => {
      const r = gc.getBoundingClientRect();
      gW = Math.max(1, Math.round(r.width));
      gH = Math.max(1, Math.round(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      gc.width = gW * dpr;
      gc.height = gH * dpr;
      gx.setTransform(dpr, 0, 0, dpr, 0, 0);

      parts = [];
      const count = gW < 700 ? 70 : 130;
      for (let i = 0; i < count; i++) {
        parts.push({
          x: Math.random() * gW,
          y: Math.random() * gH,
          vy: 0.18 + Math.random() * 0.42,
          ph: Math.random() * Math.PI * 2,
          red: Math.random() < 0.08,
        });
      }
      drawStatic();
    };

    const frame = () => {
      const c = gapColors();
      gx.clearRect(0, 0, gW, gH);
      for (const p of parts) {
        p.y += p.vy;
        if (p.y > gH + 4) {
          p.y = -4;
          p.x = Math.random() * gW;
        }
        const tt = p.y / gH;
        const wob = tt > 0.3 && tt < 0.64 ? 15 : 4;
        let x = p.x + Math.sin(p.y * 0.014 + p.ph) * wob;
        if (tt > 0.6) {
          const k = Math.pow((tt - 0.6) / 0.4, 2.2);
          x += (gW / 2 - x) * k;
        }
        gx.globalAlpha = tt > 0.92 ? 0.35 * (1 - (tt - 0.92) / 0.08) : 0.3;
        gx.fillStyle = p.red ? c.accent : c.base;
        gx.beginPath();
        gx.arc(x, p.y, 1, 0, Math.PI * 2);
        gx.fill();
      }
      gx.globalAlpha = 1;
      gRaf = gIn ? window.requestAnimationFrame(frame) : 0;
    };

    const stop = () => {
      if (gRaf) {
        window.cancelAnimationFrame(gRaf);
        gRaf = 0;
      }
    };

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const en of entries) {
            gIn = en.isIntersecting;
            if (gIn) {
              if (parts.length === 0) build();
              if (!reduce) {
                stop();
                gRaf = window.requestAnimationFrame(frame);
              }
            } else {
              stop();
            }
          }
        },
        { threshold: 0 }
      );
      io.observe(gc);
    } else {
      build();
    }

    const onVis = () => {
      if (document.hidden) stop();
      else if (gIn && !reduce) {
        stop();
        gRaf = window.requestAnimationFrame(frame);
      }
    };

    const onTheme = () => {
      if (reduce) drawStatic();
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (gIn) build();
      }, 200);
    };

    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("raka-theme-change", onTheme);
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("raka-theme-change", onTheme);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <section className="gap" id="gap" data-nav="The Gap" data-nav-idx="02">
      <canvas ref={canvasRef} className="gap-canvas" aria-hidden="true" />
      <div className="gap-inner">
        <p className="eyebrow gap-top-label">
          <i aria-hidden="true" />
          Masalah yang sering terjadi
        </p>
        <h2 className="gap-display">Gagasan strategis &amp; kebutuhan operasional</h2>
        <div className="gap-node" aria-label="The execution gap">
          <span>
            The
            <br />
            Execution
            <br />
            Gap
          </span>
        </div>
        <p className="gap-sub">
          Spreadsheet manual · sistem terpisah · arsitektur berlebihan
        </p>
        <h2 className="gap-display">Sistem produksi yang berjalan nyata</h2>
        <p className="eyebrow gap-bot-label">Titik peran saya dalam eksekusi</p>
      </div>
    </section>
  );
}
