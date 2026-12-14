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
import { PortfolioSchema, ProjectBaseSchema } from "@/lib/schema";

const UpdateProjectPayloadSchema = z.object({
  sha: z.string().min(1, "SHA wajib disertakan"),
  project: ProjectBaseSchema.partial(),
});

const DeleteProjectPayloadSchema = z.object({
  sha: z.string().min(1, "SHA wajib disertakan"),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await getAdminSession(req);
  if (!session) {
    return apiError(401, "Sesi tidak valid atau telah berakhir", "UNAUTHORIZED");
  }
  if (!verifyMutationOrigin(req)) {
    return apiError(403, "Origin permintaan tidak diizinkan", "FORBIDDEN_ORIGIN");
  }

  const { slug } = await context.params;
  const targetSlug = slug.trim().toLowerCase();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError(400, "Payload JSON tidak valid", "VALIDATION_ERROR");
  }

  const parsedPayload = UpdateProjectPayloadSchema.safeParse(body);
  if (!parsedPayload.success) {
    return apiError(
      422,
      "Validasi pembaruan proyek gagal",
      "VALIDATION_ERROR",
      zodIssuesToFields(parsedPayload.error.issues)
    );
  }

  if (
    parsedPayload.data.project.slug &&
    parsedPayload.data.project.slug !== targetSlug
  ) {
    return apiError(
      422,
      "Slug bersifat immutable dan tidak dapat diubah setelah dibuat",
      "VALIDATION_ERROR",
      { "project.slug": "Slug tidak dapat diubah" }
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

    const idx = current.data.projects.findIndex((p) => p.slug === targetSlug);
    if (idx < 0) {
      return apiError(404, "Proyek tidak ditemukan", "NOT_FOUND");
    }

    const existing = current.data.projects[idx];
    const now = new Date().toISOString();
    const updated = {
      ...existing,
      ...parsedPayload.data.project,
      slug: existing.slug,
      createdAt: existing.createdAt || now,
      updatedAt: now,
    };

    const nextProjects = [...current.data.projects];
    nextProjects[idx] = updated;

    const nextPortfolio = {
      ...current.data,
      projects: sortProjects(nextProjects),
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
      message: `admin: update ${targetSlug}`,
    });

    return NextResponse.json({
      project: updated,
      sha: result.sha,
      commitSha: result.commitSha,
      updatedAt: result.updatedAt,
      source: result.source,
    });
  } catch (err) {
    if (err instanceof ContentConflictError) {
      return apiError(409, err.message, "CONTENT_CONFLICT");
    }
    if (err instanceof GitHubConfigError) {
      return apiError(500, err.message, "CONFIG_ERROR");
    }
    return apiError(500, "Gagal memperbarui proyek", "INTERNAL_ERROR");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await getAdminSession(req);
  if (!session) {
    return apiError(401, "Sesi tidak valid atau telah berakhir", "UNAUTHORIZED");
  }
  if (!verifyMutationOrigin(req)) {
    return apiError(403, "Origin permintaan tidak diizinkan", "FORBIDDEN_ORIGIN");
  }

  const { slug } = await context.params;
  const targetSlug = slug.trim().toLowerCase();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError(400, "Payload JSON tidak valid", "VALIDATION_ERROR");
  }

  const parsedPayload = DeleteProjectPayloadSchema.safeParse(body);
  if (!parsedPayload.success) {
    return apiError(
      422,
      "SHA wajib disertakan untuk menghapus proyek",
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

    const exists = current.data.projects.some((p) => p.slug === targetSlug);
    if (!exists) {
      return apiError(404, "Proyek tidak ditemukan", "NOT_FOUND");
    }

    const nextPortfolio = {
      ...current.data,
      projects: sortProjects(
        current.data.projects.filter((p) => p.slug !== targetSlug)
      ),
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
      message: `admin: delete ${targetSlug}`,
    });

    return NextResponse.json({
      sha: result.sha,
      commitSha: result.commitSha,
      updatedAt: result.updatedAt,
      source: result.source,
    });
  } catch (err) {
    if (err instanceof ContentConflictError) {
      return apiError(409, err.message, "CONTENT_CONFLICT");
    }
    if (err instanceof GitHubConfigError) {
      return apiError(500, err.message, "CONFIG_ERROR");
    }
    return apiError(500, "Gagal menghapus proyek", "INTERNAL_ERROR");
  }
}
