import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import {
  DUMMY_BCRYPT_HASH,
  checkRateLimit,
  createSession,
  loadUserSession,
  resetRateLimit,
  verifyPassword,
} from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

const schema = z.object({
  email: z.string().trim().min(3, "Masukkan email atau NRP"),
  password: z.string().min(1, "Password wajib diisi"),
});

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const body = schema.parse(await req.json());
    const identifier = body.email.trim().toLowerCase();
    const rateKey = `login:${ip}:${identifier}`;

    const rate = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Terlalu banyak percobaan login. Coba lagi dalam ${rate.retryAfterSec} detik.`,
        429
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { nrp: body.email.trim() }],
      },
    });

    // Jalankan bcrypt.compare meskipun user tidak ditemukan untuk mencegah timing enumeration
    const hashToCheck = user?.passwordHash ?? DUMMY_BCRYPT_HASH;
    const passwordMatches = await verifyPassword(body.password, hashToCheck);

    if (!user || !passwordMatches) {
      return jsonError("Email/NRP atau password salah", 401);
    }

    if (!user.isActive) {
      return jsonError("Akun dinonaktifkan. Hubungi administrator.", 403);
    }

    const session = await loadUserSession(user.id);
    if (!session) return jsonError("Akun tidak aktif", 403);

    resetRateLimit(rateKey);
    await createSession(session);
    return jsonOk({ user: session });
  } catch (err) {
    return handleApiError(err);
  }
}
