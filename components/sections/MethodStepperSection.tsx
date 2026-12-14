"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState, type KeyboardEvent } from "react";

const STEPS = [
  {
    kicker: "01 · Audit",
    tab: "01 Audit",
    title: "Cari bagian kerja yang paling menyita waktu.",
    body: "Cukup ceritakan alur kerja Anda sekarang. Kita tentukan mana yang perlu dibuatkan website, AI tool, atau browser extension.",
  },
  {
    kicker: "02 · Architect",
    tab: "02 Rancang",
    title: "Alur simpel, data rapi, tanpa fitur mubazir.",
    body: "Skema data dan antarmuka dirancang seringkas mungkin supaya tim Anda tidak perlu belajar ulang dari nol.",
  },
  {
    kicker: "03 · Ship",
    tab: "03 Bangun",
    title: "Eksekusi cepat, langsung siap dicoba.",
    body: "Pengembangan dilakukan bertahap dan transparan hingga rilis ke produksi atau terpasang di browser Anda.",
  },
  {
    kicker: "04 · Verify",
    tab: "04 Uji",
    title: "Pastikan benar-benar enak dipakai.",
    body: "Diperiksa langsung bersama alur kerja nyata Anda. Jika ada yang kurang pas, langsung disesuaikan.",
  },
];

const TRACE_BARS = [
  { name: "Input manual berulang", state: "Prioritas", width: "88%", hi: true },
  { name: "Data tercecer lintas file", state: "Perlu dirapikan", width: "71%", hi: true },
  { name: "Follow-up chat lambat", state: "Otomasi", width: "43%", hi: false },
  { name: "Fitur tidak terpakai", state: "Dihapus", width: "20%", hi: false },
];

const SCHEMA_LINES = [
  { text: "workflow.blueprint          ✓", cls: "c-ok" },
  { text: "├─ input   → form / browser  ✓", cls: "c-key" },
  { text: "├─ process → AI / validasi   ✓", cls: "c-key" },
  { text: "├─ output  → siap pakai      ✓", cls: "c-key" },
  { text: "└─ privacy → aman terkendali ✓", cls: "c-ok" },
];

const PIPE_NODES = [
  { k: "01", title: "Brief", sub: "15 menit" },
  { k: "02", title: "Prototipe", sub: "interaktif" },
  { k: "03", title: "Build", sub: "teruji" },
  { k: "04", title: "Live", sub: "siap pakai" },
];

export function MethodStepperSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const step = STEPS[activeIndex];

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = e.key === "ArrowRight" ? (idx + 1) % 4 : (idx + 3) % 4;
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="sec" id="method" data-nav="Method" data-nav-idx="04">
      <div className="wrap">
        <div className="method-head">
          <p className="eyebrow">
            <i aria-hidden="true" />
            Alur kerja sama
          </p>
          <h2 className="h2">Audit. Rancang. Bangun. Uji.</h2>
        </div>

        <div className="method-grid">
          <AnimatePresence mode="wait">
            <motion.div
              key={step.kicker}
              className="step-copy"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.22 }}
            >
              <p className="step-kicker">{step.kicker}</p>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </motion.div>
          </AnimatePresence>

          <div className="blueprint">
            <AnimatePresence mode="wait">
              {activeIndex === 0 && (
                <motion.div
                  key="panel-0"
                  id="panel-0"
                  role="tabpanel"
                  aria-labelledby="tab-0"
                  className="panel"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="fig-head">
                    <span>FIG. 1 — Pemetaan hambatan</span>
                    <span className="fig-tag">Audit</span>
                  </div>
                  <div className="fig-body">
                    <div className="trace">
                      {TRACE_BARS.map((bar, i) => (
                        <div
                          key={bar.name}
                          className={`trace-row ${bar.hi ? "hi" : ""}`}
                        >
                          <div className="trace-top">
                            <span className="trace-name">{bar.name}</span>
                            <span className="trace-state">{bar.state}</span>
                          </div>
                          <span className="trace-bar">
                            <motion.i
                              initial={{ width: "0%" }}
                              animate={{ width: bar.width }}
                              transition={{
                                duration: 0.55,
                                delay: i * 0.08,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            />
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="fig-note">
                    Hanya bangun bagian yang benar-benar menghemat waktu Anda.
                  </p>
                </motion.div>
              )}

              {activeIndex === 1 && (
                <motion.div
                  key="panel-1"
                  id="panel-1"
                  role="tabpanel"
                  aria-labelledby="tab-1"
                  className="panel"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="fig-head">
                    <span>FIG. 2 — Struktur sistem</span>
                    <span className="fig-tag">Clean Spec</span>
                  </div>
                  <div className="fig-body">
                    <pre className="fig-code">
                      {SCHEMA_LINES.map((line, i) => (
                        <motion.span
                          key={line.text}
                          className={line.cls}
                          style={{ display: "block" }}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25, delay: i * 0.07 }}
                        >
                          {line.text}
                        </motion.span>
                      ))}
                    </pre>
                  </div>
                  <p className="fig-note">
                    Alur input–proses–output dikunci sejak awal agar bebas drama.
                  </p>
                </motion.div>
              )}

              {activeIndex === 2 && (
                <motion.div
                  key="panel-2"
                  id="panel-2"
                  role="tabpanel"
                  aria-labelledby="tab-2"
                  className="panel"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="fig-head">
                    <span>FIG. 3 — Proses eksekusi</span>
                    <span className="fig-tag">Delivery</span>
                  </div>
                  <div className="fig-body">
                    <div className="pipe">
                      {PIPE_NODES.map((node, i) => (
                        <div key={node.k} style={{ display: "contents" }}>
                          <motion.div
                            className="pipe-node"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.28, delay: i * 0.1 }}
                          >
                            <span className="pn-k">{node.k}</span>
                            <strong>{node.title}</strong>
                            <em>{node.sub}</em>
                          </motion.div>
                          {i < PIPE_NODES.length - 1 && (
                            <i className="pipe-link" aria-hidden="true" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="fig-note">
                    Progres bisa Anda pantau langsung lewat preview link.
                  </p>
                </motion.div>
              )}

              {activeIndex === 3 && (
                <motion.div
                  key="panel-3"
                  id="panel-3"
                  role="tabpanel"
                  aria-labelledby="tab-3"
                  className="panel"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="fig-head">
                    <span>FIG. 4 — Standar rilis</span>
                    <span className="fig-tag">Ready</span>
                  </div>
                  <div className="fig-body">
                    <div className="checks">
                      {[
                        ["Cepat di desktop & mobile", "≤ 2.5s", "Lulus"],
                        ["Desain rapi tanpa bergeser", "< 0.05 CLS", "Lulus"],
                        ["Aman & tervalidasi", "Strict", "Lulus"],
                        ["Siap dipakai tim", "Handover", "Siap"],
                      ].map(([name, target, state], i) => (
                        <motion.div
                          key={name}
                          className="check-row"
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25, delay: i * 0.08 }}
                        >
                          <span className="check-name">{name}</span>
                          <span className="check-target">{target}</span>
                          <span className="check-state">{state}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  <p className="fig-note">
                    Diperiksa langsung bersama pengguna nyata sebelum serah terima.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="tabs">
          <div
            className="tabs-inner"
            role="tablist"
            aria-label="Tahapan kerja sama"
          >
            {STEPS.map((s, idx) => {
              const selected = activeIndex === idx;
              return (
                <button
                  key={s.tab}
                  id={`tab-${idx}`}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`panel-${idx}`}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  style={{
                    position: "relative",
                    background: "transparent",
                    boxShadow: "none",
                  }}
                >
                  {selected && (
                    <motion.span
                      layoutId="method-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: "999px",
                        background: "var(--surface)",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
                        zIndex: 0,
                      }}
                    />
                  )}
                  <span style={{ position: "relative", zIndex: 1 }}>
                    {s.tab}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
