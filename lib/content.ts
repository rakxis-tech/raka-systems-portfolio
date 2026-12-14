import fs from "node:fs";
import path from "node:path";
import { PortfolioSchema, type PortfolioData, type ProjectData } from "./schema";

const CONTENT_PATH = path.join(process.cwd(), "content", "portfolio.json");

export function readPortfolio(): PortfolioData {
  const raw = fs.readFileSync(CONTENT_PATH, "utf-8");
  const json = JSON.parse(raw);
  return PortfolioSchema.parse(json);
}

export function sortProjects(projects: ProjectData[]): ProjectData[] {
  return [...projects].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title, "id");
  });
}

export function getPublishedProjects(data?: PortfolioData): ProjectData[] {
  const portfolio = data ?? readPortfolio();
  return sortProjects(portfolio.projects.filter((p) => p.published));
}

export function getProjectBySlug(
  slug: string,
  data?: PortfolioData
): ProjectData | undefined {
  const portfolio = data ?? readPortfolio();
  const normalized = slug.trim().toLowerCase();
  return portfolio.projects.find((p) => p.slug === normalized && p.published);
}
