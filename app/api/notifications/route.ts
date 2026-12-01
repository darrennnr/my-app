import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

const LEGACY_TYPE_MAP: Record<string, string> = {
  task_deadline: "tugas",
  schedule_change: "jadwal",
  announcement: "pengumuman",
  piket: "sistem",
  system: "sistem",
};

function normalizeType(t: string) {
  return LEGACY_TYPE_MAP[t] ?? t;
}

export async function GET() {
  try {
    const session = await requireSession();
    const items = await prisma.notification.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    const normalized = items.map((n) => ({
      ...n,
      type: normalizeType(n.type),
    }));
    const unread = normalized.filter((n) => !n.isRead).length;
    return jsonOk({ items: normalized, unread });
  } catch (err) {
    return handleApiError(err);
  }
}

const patchSchema = z.object({
  markAllRead: z.boolean().optional(),
  id: z.string().optional(),
  isRead: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requireSession();
    const body = patchSchema.parse(await req.json());

    if (body.markAllRead) {
      await prisma.notification.updateMany({
        where: { userId: session.id, isRead: false },
        data: { isRead: true },
      });
    } else if (body.id) {
      await prisma.notification.updateMany({
        where: { id: body.id, userId: session.id },
        data: { isRead: body.isRead ?? true },
      });
    } else {
      return jsonError("Parameter notifikasi tidak lengkap", 400);
    }

    return jsonOk({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requireSession();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID notifikasi wajib diisi", 400);

    await prisma.notification.deleteMany({
      where: { id, userId: session.id },
    });
    return jsonOk({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
