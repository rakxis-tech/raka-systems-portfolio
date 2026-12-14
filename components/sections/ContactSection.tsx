"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { SiteData } from "@/lib/schema";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/ui/Reveal";

interface ContactSectionProps {
  contact: SiteData["contact"];
}

const SERVICES = [
  "Website",
  "Landing Page",
  "AI Tools",
  "Browser Extension",
] as const;

const SCALES = ["Personal", "Perusahaan / Tim"] as const;

export function ContactSection({ contact }: ContactSectionProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([
    "Website",
  ]);
  const [scale, setScale] = useState<(typeof SCALES)[number]>("Perusahaan / Tim");
  const [copied, setCopied] = useState(false);
  const [wibTime, setWibTime] = useState("--:-- WIB");

  useEffect(() => {
    const updateClock = () => {
      try {
        const s = new Date().toLocaleTimeString("en-GB", {
          timeZone: "Asia/Jakarta",
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        });
        setWibTime(`${s} WIB`);
      } catch {
        setWibTime("UTC+7");
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 20000);
    return () => window.clearInterval(timer);
  }, []);

  const toggleService = (service: string) => {
    setSelectedServices((prev) => {
      if (prev.includes(service)) {
        return prev.length > 1 ? prev.filter((s) => s !== service) : prev;
      }
      return [...prev, service];
    });
  };

  const mailtoHref = useMemo(() => {
    const list = selectedServices.join(", ");
    const subject = encodeURIComponent(
      `[Proyek Freelance] ${list} (${scale})`
    );
    const body = encodeURIComponent(
      `Halo Raka Indrabrata Setiawan,\n\nSaya tertarik berdiskusi mengenai pembuatan:\n- Kebutuhan: ${list}\n- Skala: ${scale}\n- Masalah / alur kerja saat ini: \n\nTerima kasih.`
    );
    return `mailto:${contact.email}?subject=${subject}&body=${body}`;
  }, [contact.email, scale, selectedServices]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(contact.email);
      } else {
        const ta = document.createElement("textarea");
        ta.value = contact.email;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      className="sec contact"
      id="contact"
      data-nav="Contact"
      data-nav-idx="07"
    >
      <div className="wrap contact-grid">
        <Reveal>
          <p className="eyebrow">
            <i aria-hidden="true" />
            Freelance inquiry
          </p>
          <h2 className="h2">{contact.headline}</h2>
          <p className="lead">{contact.subline}</p>

          <div style={{ marginTop: "28px" }}>
            <p
              className="mono"
              style={{
                fontSize: "10px",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginBottom: "10px",
              }}
            >
              1. Pilih kebutuhan Anda
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {SERVICES.map((svc) => {
                const active = selectedServices.includes(svc);
                return (
                  <motion.button
                    key={svc}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => toggleService(svc)}
                    aria-pressed={active}
                    style={{
                      height: "36px",
                      padding: "0 14px",
                      borderRadius: "999px",
                      border: `1px solid ${active ? "var(--fg)" : "var(--border)"}`,
                      background: active ? "var(--fg)" : "var(--surface)",
                      color: active ? "var(--bg)" : "var(--fg-2)",
                      fontSize: "13px",
                      fontWeight: 500,
                      transition: "all 0.16s ease",
                    }}
                  >
                    {active ? `✓ ${svc}` : svc}
                  </motion.button>
                );
              })}
            </div>

            <p
              className="mono"
              style={{
                fontSize: "10px",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginTop: "18px",
                marginBottom: "10px",
              }}
            >
              2. Skala workflow
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {SCALES.map((sc) => {
                const active = scale === sc;
                return (
                  <motion.button
                    key={sc}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setScale(sc)}
                    aria-pressed={active}
                    style={{
                      height: "34px",
                      padding: "0 14px",
                      borderRadius: "999px",
                      border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
                      background: active ? "var(--accent-soft)" : "var(--surface)",
                      color: active ? "var(--fg)" : "var(--fg-2)",
                      fontSize: "12.5px",
                      fontWeight: 500,
                    }}
                  >
                    {sc}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <Reveal className="contact-card">
          <div className="cc-row">
            <div className="cc-k">
              <i aria-hidden="true" />
              Brief siap kirim
            </div>
            <p
              style={{
                marginTop: "10px",
                fontSize: "13.5px",
                color: "var(--fg-2)",
                lineHeight: 1.55,
              }}
            >
              <strong>{selectedServices.join(" + ")}</strong> untuk workflow{" "}
              <strong>{scale}</strong>.
            </p>
            <div style={{ marginTop: "14px" }}>
              <MagneticButton className="btn-dark" href={mailtoHref}>
                Kirim brief via Email →
              </MagneticButton>
            </div>
          </div>

          <div className="cc-row">
            <div className="cc-k">Email langsung</div>
            <div className="cc-mail">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <button
                type="button"
                className={`copy ${copied ? "ok" : ""}`}
                onClick={handleCopy}
              >
                {copied ? "Copied ✓" : "Copy email"}
              </button>
            </div>
          </div>

          <div className="cc-row">
            <div className="cc-k">LinkedIn</div>
            <a
              className="cc-link"
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{contact.linkedin.replace(/^https?:\/\//, "")}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M7 17 17 7M9 7h8v8" />
              </svg>
            </a>
          </div>

          <div className="cc-row">
            <div className="cc-k">Lokasi &amp; waktu</div>
            <div className="cc-time">
              <b>{wibTime}</b>
              <span>{contact.location} · UTC+7</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
