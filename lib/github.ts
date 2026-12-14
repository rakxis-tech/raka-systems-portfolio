import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Octokit } from "@octokit/rest";
import { PortfolioSchema, type PortfolioData } from "./schema";

const LOCAL_CONTENT_PATH = path.join(process.cwd(), "content", "portfolio.json");

export class ContentConflictError extends Error {
  constructor(message = "Konten telah berubah di repositori. Muat ulang data terbaru sebelum menyimpan.") {
    super(message);
    this.name = "ContentConflictError";
  }
}

export class GitHubConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GitHubConfigError";
  }
}

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || "main";
  const contentPath = process.env.CONTENT_PATH || "content/portfolio.json";

  return { token, owner, repo, branch, contentPath };
}

function computeLocalSha(content: string): string {
  return crypto.createHash("sha256").update(content).digest("hex").slice(0, 40);
}

export async function fetchPortfolioWithSha(): Promise<{
  data: PortfolioData;
  sha: string;
  source: "github" | "local";
}> {
  const cfg = getGitHubConfig();

  if (cfg.token && cfg.owner && cfg.repo) {
    const octokit = new Octokit({ auth: cfg.token });
    const response = await octokit.repos.getContent({
      owner: cfg.owner,
      repo: cfg.repo,
      path: cfg.contentPath,
      ref: cfg.branch,
    });

    if (Array.isArray(response.data) || response.data.type !== "file") {
      throw new GitHubConfigError("CONTENT_PATH bukan merupakan file yang valid di GitHub");
    }

    const decoded = Buffer.from(response.data.content, "base64").toString("utf-8");
    const parsed = PortfolioSchema.parse(JSON.parse(decoded));

    return {
      data: parsed,
      sha: response.data.sha,
      source: "github",
    };
  }

  if (process.env.NODE_ENV === "production") {
    throw new GitHubConfigError(
      "Konfigurasi GitHub (GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO) belum lengkap"
    );
  }

  const raw = fs.readFileSync(LOCAL_CONTENT_PATH, "utf-8");
  const parsed = PortfolioSchema.parse(JSON.parse(raw));
  return {
    data: parsed,
    sha: computeLocalSha(raw),
    source: "local",
  };
}

export async function commitPortfolioWithSha(params: {
  data: PortfolioData;
  expectedSha: string;
  message: string;
}): Promise<{
  sha: string;
  commitSha: string;
  updatedAt: string;
  source: "github" | "local";
}> {
  const validated = PortfolioSchema.parse(params.data);
  const serialized = `${JSON.stringify(validated, null, 2)}\n`;
  const updatedAt = new Date().toISOString();
  const cfg = getGitHubConfig();

  if (cfg.token && cfg.owner && cfg.repo) {
    const octokit = new Octokit({ auth: cfg.token });

    const current = await fetchPortfolioWithSha();
    if (current.sha !== params.expectedSha) {
      throw new ContentConflictError();
    }

    try {
      const result = await octokit.repos.createOrUpdateFileContents({
        owner: cfg.owner,
        repo: cfg.repo,
        path: cfg.contentPath,
        branch: cfg.branch,
        message: params.message,
        content: Buffer.from(serialized, "utf-8").toString("base64"),
        sha: params.expectedSha,
      });

      return {
        sha: result.data.content?.sha || "",
        commitSha: result.data.commit.sha || "",
        updatedAt,
        source: "github",
      };
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if (status === 409 || status === 422) {
        throw new ContentConflictError();
      }
      throw err;
    }
  }

  if (process.env.NODE_ENV === "production") {
    throw new GitHubConfigError(
      "Konfigurasi GitHub (GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO) belum lengkap"
    );
  }

  const currentRaw = fs.readFileSync(LOCAL_CONTENT_PATH, "utf-8");
  const currentSha = computeLocalSha(currentRaw);
  if (currentSha !== params.expectedSha) {
    throw new ContentConflictError();
  }

  fs.writeFileSync(LOCAL_CONTENT_PATH, serialized, "utf-8");
  const newSha = computeLocalSha(serialized);
  return {
    sha: newSha,
    commitSha: `local-${newSha.slice(0, 7)}`,
    updatedAt,
    source: "local",
  };
}
