import type { SiteData } from "@/lib/schema";
import { MagneticButton } from "@/components/ui/MagneticButton";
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
              Raka Indrabrata Setiawan · Freelance Builder
            </p>
            <h1 className="display">{site.headline}</h1>
            <p className="lead">{site.subline}</p>
            <div className="hero-cta">
              <MagneticButton className="btn-dark" href="#contact">
                Diskusi proyek
              </MagneticButton>
              <MagneticButton className="btn-line" href="#work">
                Lihat hasil karya{" "}
                <span className="arw" aria-hidden="true">
                  →
                </span>
              </MagneticButton>
            </div>
            <p className="hero-note">
              {site.heroNote || `${projectCount} proyek aktif · Cirebon, ID`}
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
