"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface TelemetryOrbProps {
  artifactCount: number;
}

const ORB_MODES = [
  {
    id: "web",
    kicker: "01 · Web & Landing",
    title: "Website & Landing Page",
    detail: "Cepat, responsif, siap konversi untuk bisnis & profil profesional.",
    pill: "READY FOR WEB BUILD",
  },
  {
    id: "ai",
    kicker: "02 · AI Workflow",
    title: "AI-Based Tools & Agents",
    detail: "Otomasi tugas berulang, olah dokumen, dan asisten data internal.",
    pill: "AI PIPELINE ARMED",
  },
  {
    id: "ext",
    kicker: "03 · Extensions",
    title: "Chrome & Edge Extension",
    detail: "Alat bantu kerja langsung di browser—personal maupun corporate.",
    pill: "BROWSER EXTENSION READY",
  },
];

export function TelemetryOrb({ artifactCount }: TelemetryOrbProps) {
  const teleRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeMode = ORB_MODES[activeIdx];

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
    <div className="hero-visual" aria-label="Fokus layanan freelance interaktif">
      <div className="tele" ref={teleRef}>
        <div
          className="disc"
          role="button"
          tabIndex={0}
          aria-label="Ganti fokus layanan di radar telemetri"
          onClick={() => setActiveIdx((i) => (i + 1) % ORB_MODES.length)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActiveIdx((i) => (i + 1) % ORB_MODES.length);
            }
          }}
          style={{ cursor: "pointer" }}
        >
          <span className="ring r1" />
          <span className="ring r2" />
          <span className="ring r3" />
          <span className="ticks" />
          <span className="ring-dash" />
          <span className="axis x" />
          <span className="axis y" />
          <motion.span
            key={activeMode.id}
            className="core"
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
          />
        </div>

        {ORB_MODES.map((mode, idx) => {
          const posClass = idx === 0 ? "c1" : idx === 1 ? "c2" : "c3";
          const isActive = idx === activeIdx;
          return (
            <motion.button
              key={mode.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`callout ${posClass}`}
              aria-pressed={isActive}
              style={{
                textAlign: "left",
                borderColor: isActive ? "var(--accent)" : undefined,
                boxShadow: isActive
                  ? "0 12px 28px -16px rgba(217, 45, 32, 0.35)"
                  : undefined,
              }}
            >
              <div className="cl-k" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>{mode.kicker}</span>
                {isActive && (
                  <span
                    style={{
                      width: "5px",
                      height: "5px",
                      borderRadius: "50%",
                      background: "var(--accent)",
                    }}
                  />
                )}
              </div>
              <div className="cl-v">{mode.title}</div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeMode.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          style={{ textAlign: "center", maxWidth: "36ch" }}
        >
          <span className="status-pill">
            <i aria-hidden="true" />
            {activeMode.pill} · {artifactCount} LIVE
          </span>
          <p
            style={{
              marginTop: "10px",
              fontSize: "12.5px",
              color: "var(--muted)",
              lineHeight: 1.45,
            }}
          >
            {activeMode.detail}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
