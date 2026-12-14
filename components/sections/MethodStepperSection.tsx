"use client";

import { useRef, useState, type KeyboardEvent } from "react";

const STEPS = [
  {
    kicker: "Step 01 · Audit",
    tab: "01 Audit",
    title: "Membedah akar masalah, bukan sekadar gejalanya.",
    body: "Sebelum menulis satu baris kode pun, saya memetakan proses manual yang menyita waktu, data yang tersebar tidak terstruktur, serta komponen yang sebenarnya tidak perlu dibangun.",
  },
  {
    kicker: "Step 02 · Architect",
    tab: "02 Architect",
    title: "Struktur data tertib agar sistem mudah berkembang.",
    body: "Skema data divalidasi secara ketat, alur state dirancang eksplisit, dan pemisahan server serta client dijaga bersih agar sistem tetap stabil saat skala bertambah.",
  },
  {
    kicker: "Step 03 · Ship",
    tab: "03 Ship",
    title: "Eksekusi terstruktur, langsung menuju produksi.",
    body: "Menggabungkan fondasi rekayasa perangkat lunak dengan alur kerja berbantuan AI untuk mempercepat waktu pengembangan tanpa mengorbankan kualitas kode. Deployment berjalan otomatis dan siap diuji pengguna nyata.",
  },
  {
    kicker: "Step 04 · Verify",
    tab: "04 Verify",
    title: "Validasi di lapangan, bukan berdasarkan asumsi.",
    body: "Memeriksa performa, skenario tepi, hingga perilaku pengguna aktual. Ketika ditemukan ketidaksesuaian dengan data lapangan, perbaikan dilakukan secara cepat dan terukur.",
  },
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
            How I build
          </p>
          <h2 className="h2">Audit. Architect. Ship. Verify.</h2>
        </div>

        <div className="method-grid">
          <div className="step-copy">
            <p className="step-kicker">{step.kicker}</p>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>

          <div className="blueprint">
            {activeIndex === 0 && (
              <div
                id="panel-0"
                role="tabpanel"
                aria-labelledby="tab-0"
                className="panel"
              >
                <div className="fig-head">
                  <span>FIG. 1 — Bottleneck trace</span>
                  <span className="fig-tag">Audit</span>
                </div>
                <div className="fig-body">
                  <div className="trace">
                    <div className="trace-row hi">
                      <div className="trace-top">
                        <span className="trace-name">Input manual berulang</span>
                        <span className="trace-state">Friksi tinggi</span>
                      </div>
                      <span className="trace-bar">
                        <i style={{ width: "88%" }} />
                      </span>
                    </div>
                    <div className="trace-row hi">
                      <div className="trace-top">
                        <span className="trace-name">
                          Data tersebar lintas berkas
                        </span>
                        <span className="trace-state">Duplikasi</span>
                      </div>
                      <span className="trace-bar">
                        <i style={{ width: "71%" }} />
                      </span>
                    </div>
                    <div className="trace-row">
                      <div className="trace-top">
                        <span className="trace-name">
                          Koordinasi menunggu balasan pesan
                        </span>
                        <span className="trace-state">Menunggu</span>
                      </div>
                      <span className="trace-bar">
                        <i style={{ width: "43%" }} />
                      </span>
                    </div>
                    <div className="trace-row">
                      <div className="trace-top">
                        <span className="trace-name">
                          Fitur yang tidak terpakai
                        </span>
                        <span className="trace-state">Dieliminasi</span>
                      </div>
                      <span className="trace-bar">
                        <i style={{ width: "22%" }} />
                      </span>
                    </div>
                  </div>
                </div>
                <p className="fig-note">
                  Friksi relatif tiap tahapan — berdasarkan hasil audit, bukan
                  asumsi.
                </p>
              </div>
            )}

            {activeIndex === 1 && (
              <div
                id="panel-1"
                role="tabpanel"
                aria-labelledby="tab-1"
                className="panel"
              >
                <div className="fig-head">
                  <span>FIG. 2 — Schema &amp; boundary</span>
                  <span className="fig-tag">Zod · strict</span>
                </div>
                <div className="fig-body">
                  <pre className="fig-code">
                    <span className="c-mut">portfolio</span>.schema{"            "}
                    <span className="c-ok">✓</span>
                    {"\n"}├─ site{"                    "}
                    <span className="c-ok">✓</span> wajib
                    {"\n"}├─ projects[]{"              "}
                    <span className="c-ok">✓</span> slug unik
                    {"\n"}│  ├─ status{"               "}
                    <span className="c-key">enum</span> live · beta · wip
                    {"\n"}│  ├─ order{"                "}
                    <span className="c-key">int</span> 0–999 · unik
                    {"\n"}│  └─ sections[]{"           "}
                    <span className="c-key">maks 5</span> · ≤ 400 karakter
                    {"\n"}└─ contact.email{"           "}
                    <span className="c-ok">✓</span> format email valid
                  </pre>
                </div>
                <p className="fig-note">
                  Data tidak valid ditolak di gerbang — build, API, dan CLI
                  menggunakan skema tunggal yang sama.
                </p>
              </div>
            )}

            {activeIndex === 2 && (
              <div
                id="panel-2"
                role="tabpanel"
                aria-labelledby="tab-2"
                className="panel"
              >
                <div className="fig-head">
                  <span>FIG. 3 — Deploy pipeline</span>
                  <span className="fig-tag">GitOps</span>
                </div>
                <div className="fig-body">
                  <div className="pipe">
                    <div className="pipe-node">
                      <span className="pn-k">01</span>
                      <strong>Commit</strong>
                      <em>content json</em>
                    </div>
                    <i className="pipe-link" aria-hidden="true" />
                    <div className="pipe-node">
                      <span className="pn-k">02</span>
                      <strong>Validate</strong>
                      <em>zod schema</em>
                    </div>
                    <i className="pipe-link" aria-hidden="true" />
                    <div className="pipe-node">
                      <span className="pn-k">03</span>
                      <strong>Build</strong>
                      <em>atomic</em>
                    </div>
                    <i className="pipe-link" aria-hidden="true" />
                    <div className="pipe-node">
                      <span className="pn-k">04</span>
                      <strong>Live</strong>
                      <em>production</em>
                    </div>
                  </div>
                </div>
                <p className="fig-note">
                  Deployment otomatis, terukur, dan langsung siap digunakan oleh
                  pengguna nyata.
                </p>
              </div>
            )}

            {activeIndex === 3 && (
              <div
                id="panel-3"
                role="tabpanel"
                aria-labelledby="tab-3"
                className="panel"
              >
                <div className="fig-head">
                  <span>FIG. 4 — Reality check</span>
                  <span className="fig-tag">Verify</span>
                </div>
                <div className="fig-body">
                  <div className="checks">
                    <div className="check-row">
                      <span className="check-name">
                        Largest contentful paint
                      </span>
                      <span className="check-target">≤ 2.5s</span>
                      <span className="check-state">Target</span>
                    </div>
                    <div className="check-row">
                      <span className="check-name">
                        Cumulative layout shift
                      </span>
                      <span className="check-target">&lt; 0.05</span>
                      <span className="check-state">Target</span>
                    </div>
                    <div className="check-row">
                      <span className="check-name">Aksesibilitas (WCAG)</span>
                      <span className="check-target">≥ 95</span>
                      <span className="check-state">Target</span>
                    </div>
                    <div className="check-row">
                      <span className="check-name">Performa animasi</span>
                      <span className="check-target">60 fps</span>
                      <span className="check-state">Target</span>
                    </div>
                  </div>
                </div>
                <p className="fig-note">
                  Diukur pada kondisi nyata, bukan asumsi. Apabila melenceng dari
                  data, segera diperbaiki.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="tabs">
          <div
            className="tabs-inner"
            role="tablist"
            aria-label="Tahapan rekayasa sistem"
          >
            {STEPS.map((s, idx) => (
              <button
                key={s.tab}
                id={`tab-${idx}`}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                aria-controls={`panel-${idx}`}
                onClick={() => setActiveIndex(idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                {s.tab}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
