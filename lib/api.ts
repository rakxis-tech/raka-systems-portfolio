import { NextResponse } from "next/server";
import type { ZodIssue } from "zod";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "CONTENT_CONFLICT"
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "SLUG_EXISTS"
  | "NOT_FOUND"
  | "FORBIDDEN_ORIGIN"
  | "CONFIG_ERROR"
  | "INTERNAL_ERROR";

export function apiError(
  status: number,
  error: string,
  code: ApiErrorCode,
  fields?: Record<string, string>,
  headers?: HeadersInit
) {
  return NextResponse.json(
    fields ? { error, code, fields } : { error, code },
    { status, headers }
  );
}

export function zodIssuesToFields(issues: ZodIssue[]): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join(".") || "_root";
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}
