"use client";

import { useEffect, useState } from "react";
import type { SiteData } from "@/lib/schema";
import { Reveal } from "@/components/ui/Reveal";

interface ContactSectionProps {
  contact: SiteData["contact"];
}

export function ContactSection({ contact }: ContactSectionProps) {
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
            Direct channel
          </p>
          <h2 className="h2">{contact.headline}</h2>
          <p className="lead">{contact.subline}</p>
        </Reveal>

        <Reveal className="contact-card">
          <div className="cc-row">
            <div className="cc-k">
              <i aria-hidden="true" />
              Email
            </div>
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
            <div className="cc-k">Location telemetry</div>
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
