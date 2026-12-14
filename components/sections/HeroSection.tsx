import type { SiteData } from "@/lib/schema";
import { TelemetryOrb } from "./TelemetryOrb";

interface HeroSectionProps {
  site: SiteData;
  projectCount: number;
}

export function HeroSection({ site, projectCount }: HeroSectionProps) {
  return (
    <section className="hero" id="hero" data-nav="Overview" data-nav-idx="01">
      <div className="wrap">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <i aria-hidden="true" />
              Raka Indrabrata · {site.brandDescriptor}
            </p>
            <h1 className="display">{site.headline}</h1>
            <p className="lead">{site.subline}</p>
            <div className="hero-cta">
              <a className="btn-dark" href="#work">
                Lihat proyek
              </a>
              <a className="btn-line" href="#method">
                Metode kerja{" "}
                <span className="arw" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
            <p className="hero-note">
              {site.heroNote || `${projectCount} sistem di produksi · Cirebon, ID`}
            </p>
          </div>

          <TelemetryOrb artifactCount={projectCount} />
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <ul>
            {site.ticker.map((item, idx) => (
              <li key={`t1-${idx}`}>{item}</li>
            ))}
          </ul>
          <ul>
            {site.ticker.map((item, idx) => (
              <li key={`t2-${idx}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
