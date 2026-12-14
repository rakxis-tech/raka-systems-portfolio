import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiError, zodIssuesToFields } from "@/lib/api";
import { getAdminSession, verifyMutationOrigin } from "@/lib/auth";
import { sortProjects } from "@/lib/content";
import {
  commitPortfolioWithSha,
  ContentConflictError,
  fetchPortfolioWithSha,
  GitHubConfigError,
} from "@/lib/github";
import { PortfolioSchema, ProjectSchema } from "@/lib/schema";

const CreateProjectPayloadSchema = z.object({
  sha: z.string().min(1, "SHA wajib disertakan"),
  project: ProjectSchema,
});

export async function GET(req: NextRequest) {
  const session = await getAdminSession(req);
  if (!session) {
    return apiError(401, "Sesi tidak valid atau telah berakhir", "UNAUTHORIZED");
  }

  try {
    const { data, sha, source } = await fetchPortfolioWithSha();
    return NextResponse.json({
      site: data.site,
      projects: sortProjects(data.projects),
      sha,
      source,
    });
  } catch (err) {
    if (err instanceof GitHubConfigError) {
      return apiError(500, err.message, "CONFIG_ERROR");
    }
    return apiError(500, "Gagal mengambil data portofolio", "INTERNAL_ERROR");
  }
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession(req);
  if (!session) {
    return apiError(401, "Sesi tidak valid atau telah berakhir", "UNAUTHORIZED");
  }
  if (!verifyMutationOrigin(req)) {
    return apiError(403, "Origin permintaan tidak diizinkan", "FORBIDDEN_ORIGIN");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError(400, "Payload JSON tidak valid", "VALIDATION_ERROR");
  }

  const parsedPayload = CreateProjectPayloadSchema.safeParse(body);
  if (!parsedPayload.success) {
    return apiError(
      422,
      "Validasi proyek baru gagal",
      "VALIDATION_ERROR",
      zodIssuesToFields(parsedPayload.error.issues)
    );
  }

  try {
    const current = await fetchPortfolioWithSha();
    if (current.sha !== parsedPayload.data.sha) {
      return apiError(
        409,
        "Data konten telah berubah di repositori. Silakan muat ulang data terbaru.",
        "CONTENT_CONFLICT"
      );
    }

    const exists = current.data.projects.some(
      (p) => p.slug === parsedPayload.data.project.slug
    );
    if (exists) {
      return apiError(409, "Slug proyek sudah digunakan", "SLUG_EXISTS", {
        "project.slug": "Slug sudah digunakan oleh proyek lain",
      });
    }

    const now = new Date().toISOString();
    const newProject = {
      ...parsedPayload.data.project,
      createdAt: now,
      updatedAt: now,
    };

    const nextPortfolio = {
      ...current.data,
      projects: sortProjects([...current.data.projects, newProject]),
    };

    const fullCheck = PortfolioSchema.safeParse(nextPortfolio);
    if (!fullCheck.success) {
      return apiError(
        422,
        "Validasi skema portofolio gagal",
        "VALIDATION_ERROR",
        zodIssuesToFields(fullCheck.error.issues)
      );
    }

    const result = await commitPortfolioWithSha({
      data: fullCheck.data,
      expectedSha: parsedPayload.data.sha,
      message: `admin: create ${newProject.slug}`,
    });

    return NextResponse.json(
      {
        project: newProject,
        sha: result.sha,
        commitSha: result.commitSha,
        updatedAt: result.updatedAt,
        source: result.source,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ContentConflictError) {
      return apiError(409, err.message, "CONTENT_CONFLICT");
    }
    if (err instanceof GitHubConfigError) {
      return apiError(500, err.message, "CONFIG_ERROR");
    }
    return apiError(500, "Gagal menyimpan proyek baru", "INTERNAL_ERROR");
  }
}
