import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import {
  checkRateLimit,
  createSession,
  hashPassword,
  loadUserSession,
  requireSession,
  verifyPassword,
} from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

const schema = z.object({
  currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
  newPassword: z.string().min(8, "Password baru minimal 8 karakter").max(128),
});

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requireSession();

    const rate = checkRateLimit(`chpwd:${session.id}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        `Terlalu banyak percobaan ganti password. Coba lagi dalam ${rate.retryAfterSec} detik.`,
        429
      );
    }

    const body = schema.parse(await req.json());
    if (body.currentPassword === body.newPassword) {
      return jsonError("Password baru harus berbeda dari password saat ini", 400);
    }

    const user = await prisma.user.findUnique({ where: { id: session.id } });
    if (!user || !user.isActive) return jsonError("Akun tidak ditemukan", 404);

    const ok = await verifyPassword(body.currentPassword, user.passwordHash);
    if (!ok) return jsonError("Password saat ini salah", 400);

    const passwordHash = await hashPassword(body.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        mustChangePassword: false,
        tokenVersion: { increment: 1 },
      },
    });

    const refreshed = await loadUserSession(user.id);
    if (refreshed) {
      await createSession(refreshed);
    }

    return jsonOk({ changed: true });
  } catch (err) {
    return handleApiError(err);
  }
}
