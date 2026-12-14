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
import { PortfolioSchema } from "@/lib/schema";

const ReorderPayloadSchema = z.object({
  sha: z.string().min(1, "SHA wajib disertakan"),
  slugs: z.array(z.string().min(1)).min(1),
});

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

  const parsedPayload = ReorderPayloadSchema.safeParse(body);
  if (!parsedPayload.success) {
    return apiError(
      422,
      "Validasi pengurutan proyek gagal",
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

    const existingSlugs = current.data.projects.map((p) => p.slug);
    const incomingSlugs = parsedPayload.data.slugs;

    if (
      existingSlugs.length !== incomingSlugs.length ||
      new Set(incomingSlugs).size !== existingSlugs.length ||
      !existingSlugs.every((s) => incomingSlugs.includes(s))
    ) {
      return apiError(
        422,
        "Daftar slug harus mencakup seluruh proyek yang ada tanpa duplikasi",
        "VALIDATION_ERROR",
        { slugs: "Daftar slug tidak cocok dengan proyek saat ini" }
      );
    }

    const now = new Date().toISOString();
    const projectMap = new Map(current.data.projects.map((p) => [p.slug, p]));
    const reordered = incomingSlugs.map((slug, idx) => {
      const p = projectMap.get(slug)!;
      return {
        ...p,
        order: idx + 1,
        updatedAt: now,
      };
    });

    const nextPortfolio = {
      ...current.data,
      projects: sortProjects(reordered),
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
      message: "admin: reorder projects",
    });

    return NextResponse.json({
      projects: fullCheck.data.projects,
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
    return apiError(500, "Gagal menyimpan urutan proyek", "INTERNAL_ERROR");
  }
}
