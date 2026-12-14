"use client";

import { useState } from "react";
import type { SiteData } from "@/lib/schema";
import { Reveal } from "@/components/ui/Reveal";

interface GuardrailsBentoProps {
  site: SiteData;
}

export function GuardrailsBento({ site }: GuardrailsBentoProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = site.guardrails[selectedIdx] ?? site.guardrails[0];

  return (
    <section
      className="about"
      id="about"
      data-nav="Principles"
      data-nav-idx="06"
    >
      <div className="wrap">
        <Reveal className="bento">
          <div className="bento-head">
            <div>
              <p className="eyebrow">
                <i aria-hidden="true" />
                System principles · Background
              </p>
              <h2 className="h2">
                {site.aboutHeadline || "Standar kerja yang tidak dapat ditawar."}
              </h2>
            </div>
            <p>{site.aboutNote}</p>
          </div>

          <div className="g-grid">
            <div
              className="g-list"
              role="group"
              aria-label="Prinsip rekayasa sistem"
            >
              {site.guardrails.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className="g-item"
                  aria-pressed={selectedIdx === idx}
                  onClick={() => setSelectedIdx(idx)}
                >
                  <span className="gi-n">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="gi-t">{item.title}</span>
                  <span className="gi-d" aria-hidden="true" />
                </button>
              ))}
            </div>

            {current && (
              <div className="g-preview" aria-live="polite">
                <p className="gp-k">
                  Evidence · {String(selectedIdx + 1).padStart(2, "0")} /{" "}
                  {String(site.guardrails.length).padStart(2, "0")}
                </p>
                <h3>{current.title}</h3>
                <p>{current.body}</p>
                <div className="gp-rule" aria-hidden="true" />
                <div className="gp-foot">
                  <span>{current.evidence || "Verified engineering guardrail"}</span>
                  <span aria-hidden="true">— RAKA.SYS</span>
                </div>
              </div>
            )}
          </div>

          <div className="creds">
            {site.credentials.map((cred) => (
              <div key={`${cred.period}-${cred.label}`} className="cred">
                <i aria-hidden="true" />
                <div>
                  <div className="ck mono">{cred.period}</div>
                  <div className="cv">{cred.label}</div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
