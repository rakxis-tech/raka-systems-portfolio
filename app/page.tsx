import { getPublishedProjects, readPortfolio } from "@/lib/content";
import { FloatingIslandNav } from "@/components/nav/FloatingIslandNav";
import { HeroSection } from "@/components/sections/HeroSection";
import { ExecutionGapSection } from "@/components/sections/ExecutionGapSection";
import { PhilosophySection } from "@/components/sections/PhilosophySection";
import { MethodStepperSection } from "@/components/sections/MethodStepperSection";
import { ShowcaseGrid } from "@/components/sections/ShowcaseGrid";
import { GuardrailsBento } from "@/components/sections/GuardrailsBento";
import { ContactSection } from "@/components/sections/ContactSection";
import { DotMatrixFooter } from "@/components/sections/DotMatrixFooter";

export const dynamic = "force-static";

export default function HomePage() {
  const portfolio = readPortfolio();
  const projects = getPublishedProjects(portfolio);

  return (
    <>
      <FloatingIslandNav brandName={portfolio.site.brandName} />
      <main id="content">
        <HeroSection site={portfolio.site} projectCount={projects.length} />
        <ExecutionGapSection />
        <PhilosophySection />
        <MethodStepperSection />
        <ShowcaseGrid projects={projects} />
        <GuardrailsBento site={portfolio.site} />
        <ContactSection contact={portfolio.site.contact} />
      </main>
      <DotMatrixFooter site={portfolio.site} projects={projects} />
    </>
  );
}
