import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiError, zodIssuesToFields } from "@/lib/api";
import {
  checkLoginRateLimit,
  createSessionToken,
  getClientIp,
  getSessionCookieOptions,
  resetLoginRateLimit,
  verifyAdminPassword,
  verifyMutationOrigin,
} from "@/lib/auth";

const LoginBodySchema = z.object({
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return apiError(403, "Origin permintaan tidak diizinkan", "FORBIDDEN_ORIGIN");
  }

  const ip = getClientIp(req);
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    return apiError(
      429,
      `Terlalu banyak percobaan login. Silakan coba lagi dalam ${rate.retryAfterSeconds} detik.`,
      "RATE_LIMITED",
      undefined,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError(400, "Payload JSON tidak valid", "VALIDATION_ERROR");
  }

  const parsed = LoginBodySchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      422,
      "Validasi login gagal",
      "VALIDATION_ERROR",
      zodIssuesToFields(parsed.error.issues)
    );
  }

  const valid = await verifyAdminPassword(parsed.data.password);
  if (!valid) {
    return apiError(401, "Kata sandi tidak valid", "UNAUTHORIZED", {
      password: "Kata sandi salah",
    });
  }

  resetLoginRateLimit(ip);
  const token = await createSessionToken();
  const cookieOpts = getSessionCookieOptions(req);
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.set(cookieOpts.name, token, cookieOpts);
  return res;
}
