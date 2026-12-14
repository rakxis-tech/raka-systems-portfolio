"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

export function PhilosophySection() {
  const [mode, setMode] = useState<"hype" | "pragmatic">("hype");

  return (
    <section
      className="dark-sec manif"
      id="philosophy"
      data-nav="Manifesto"
      data-nav-idx="03"
      data-mode={mode}
    >
      <div className="wrap">
        <div className="manif-head">
          <p className="eyebrow">
            <i aria-hidden="true" />
            Kenapa hasilnya sering beda
          </p>
          <div
            className="seg"
            role="group"
            aria-label="Bandingkan cara umum dan cara saya bekerja"
          >
            {(["hype", "pragmatic"] as const).map((item) => {
              const active = mode === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(item)}
                  style={{
                    position: "relative",
                    background: "transparent",
                    color: active ? "var(--dark)" : undefined,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="manif-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: "999px",
                        background: "var(--on-dark)",
                        zIndex: 0,
                      }}
                    />
                  )}
                  <span style={{ position: "relative", zIndex: 1 }}>
                    {item === "hype" ? "Cara umum" : "Cara saya"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {mode === "hype" ? (
            <motion.p
              key="hype"
              className="stmt"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
            >
              Banyak proyek web dan AI terlihat canggih di demo, tetapi{" "}
              <span className="hl">ribet saat dipakai</span> tim Anda setiap hari.
            </motion.p>
          ) : (
            <motion.p
              key="pragmatic"
              className="stmt"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
            >
              Saya fokus pada alur kerja yang paling menyita waktu, lalu{" "}
              <span className="hl">bangun sistem yang ringan</span> dan langsung
              terpakai sejak hari pertama.
            </motion.p>
          )}
        </AnimatePresence>

        <div className="manif-body">
          <article className="logcard bad">
            <div className="lc-head">
              <span className="lc-tag">
                <i aria-hidden="true" />
                Yang sering terjadi
              </span>
              <span className="lc-meta">Risiko</span>
            </div>
            <div className="log-row">
              <span className="n">01</span>
              <p>Langsung bikin fitur banyak tanpa cek kebutuhan tim</p>
            </div>
            <div className="log-row">
              <span className="n">02</span>
              <p>Memaksa pengguna pindah ke aplikasi baru yang asing</p>
            </div>
            <div className="log-row result">
              <span className="n">03</span>
              <p>Hasil: mahal di awal, jarang dipakai, dan sulit dirawat</p>
            </div>
          </article>

          <article className="logcard good">
            <div className="lc-head">
              <span className="lc-tag">
                <i aria-hidden="true" />
                Pendekatan saya
              </span>
              <span className="lc-meta">Hasil</span>
            </div>
            <div className="log-row">
              <span className="n">01</span>
              <p>Petakan titik kerja manual yang paling makan waktu</p>
            </div>
            <div className="log-row">
              <span className="n">02</span>
              <p>Bangun web, AI tool, atau extension yang menyatu dengan kerja Anda</p>
            </div>
            <div className="log-row result">
              <span className="n">03</span>
              <p>Hasil: cepat rilis, hemat waktu harian, dan jelas biayanya</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
