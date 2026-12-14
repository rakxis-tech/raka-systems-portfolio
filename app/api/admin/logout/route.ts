import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { SESSION_COOKIE_NAME, verifyMutationOrigin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return apiError(403, "Origin permintaan tidak diizinkan", "FORBIDDEN_ORIGIN");
  }

  const res = new NextResponse(null, { status: 204 });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
