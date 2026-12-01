import { NextRequest, NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { AuthError } from "./auth";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ ok: false, error: message, details }, { status });
}

/** Cek Origin untuk mencegah CSRF pada endpoint mutasi berbasis cookie */
export function assertSameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return;
  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      throw new AuthError("Origin permintaan tidak diizinkan", 403);
    }
  } catch (err) {
    if (err instanceof AuthError) throw err;
    throw new AuthError("Origin tidak valid", 403);
  }
}

type PrismaLikeError = { code?: string; meta?: { target?: unknown } };

function isPrismaError(err: unknown): err is PrismaLikeError {
  return typeof err === "object" && err !== null && typeof (err as PrismaLikeError).code === "string";
}

export function handleApiError(err: unknown) {
  if (err instanceof AuthError) {
    return jsonError(err.message, err.status);
  }
  if (err instanceof ZodError) {
    return jsonError("Validasi gagal", 400, z.flattenError(err));
  }
  if (isPrismaError(err)) {
    if (err.code === "P2002") {
      return jsonError("Data sudah terdaftar (duplikat)", 409, err.meta);
    }
    if (err.code === "P2025") {
      return jsonError("Data tidak ditemukan", 404);
    }
    if (err.code === "P2003") {
      return jsonError("Referensi data tidak valid", 400);
    }
  }
  console.error("[API]", err);
  return jsonError("Terjadi kesalahan server", 500);
}
