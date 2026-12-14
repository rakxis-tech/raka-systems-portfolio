"use client";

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
            The anti-slop manifesto
          </p>
          <div
            className="seg"
            role="group"
            aria-label="Bandingkan pendekatan umum dan pendekatan saya"
          >
            <button
              type="button"
              aria-pressed={mode === "hype"}
              onClick={() => setMode("hype")}
            >
              Pendekatan umum
            </button>
            <button
              type="button"
              aria-pressed={mode === "pragmatic"}
              onClick={() => setMode("pragmatic")}
            >
              Pendekatan saya
            </button>
          </div>
        </div>

        {mode === "hype" ? (
          <p className="stmt">
            Sebagian besar proyek digital berhenti di dek presentasi, sarat jargon
            AI, dan <span className="hl">tidak pernah digunakan</span> oleh
            pengguna di lapangan.
          </p>
        ) : (
          <p className="stmt">
            Saya membedah hambatan operasional yang sesungguhnya, merancang
            arsitektur seminimal mungkin, dan{" "}
            <span className="hl">merilis sistem yang langsung menghemat waktu</span>{" "}
            sejak hari pertama.
          </p>
        )}

        <div className="manif-body">
          <article className="logcard bad">
            <div className="lc-head">
              <span className="lc-tag">
                <i aria-hidden="true" />
                Hype build
              </span>
              <span className="lc-meta">Output</span>
            </div>
            <div className="log-row">
              <span className="n">01</span>
              <p>Memulai dari memilih teknologi yang sedang ramai diperbincangkan</p>
            </div>
            <div className="log-row">
              <span className="n">02</span>
              <p>Menambah fitur berlebih sebelum alur kerja inti tervalidasi</p>
            </div>
            <div className="log-row">
              <span className="n">03</span>
              <p>Menumpuk lapisan abstraksi dan dependensi yang berat</p>
            </div>
            <div className="log-row result">
              <span className="n">04</span>
              <p>Hasil: terlalu kompleks, lambat, dan sulit dipelihara</p>
            </div>
          </article>

          <article className="logcard good">
            <div className="lc-head">
              <span className="lc-tag">
                <i aria-hidden="true" />
                Pragmatic systems
              </span>
              <span className="lc-meta">Output</span>
            </div>
            <div className="log-row">
              <span className="n">01</span>
              <p>Mengaudit hambatan operasional aktual dan sumber data utama</p>
            </div>
            <div className="log-row">
              <span className="n">02</span>
              <p>Mengunci skema tunggal dan batasan sistem sejak tahap awal</p>
            </div>
            <div className="log-row">
              <span className="n">03</span>
              <p>Merilis versi fungsional dengan otomasi yang terukur</p>
            </div>
            <div className="log-row result">
              <span className="n">04</span>
              <p>Hasil: berjalan di produksi, ringan, dan mudah diiterasi</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
