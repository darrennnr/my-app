import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonOk } from "@/app/lib/server/api";

export async function GET() {
  try {
    const session = await requireSession();
    const pref = await prisma.userPreference.findUnique({
      where: { userId: session.id },
    });
    let extra: Record<string, unknown> = {};
    if (pref?.data) {
      try {
        extra = JSON.parse(pref.data) as Record<string, unknown>;
      } catch {
        extra = {};
      }
    }
    return jsonOk({
      // null = akun belum punya preferensi, jadi pilihan di perangkat (default terang) dipertahankan
      theme: pref?.theme ?? null,
      locale: pref?.locale ?? "id",
      notifyTask: pref?.notifyTask ?? true,
      notifyKas: pref?.notifyKas ?? true,
      notifySched: pref?.notifySched ?? true,
      extra,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const updateSchema = z.object({
  theme: z.enum(["system", "light", "dark"]).optional(),
  locale: z.string().max(10).optional(),
  notifyTask: z.boolean().optional(),
  notifyKas: z.boolean().optional(),
  notifySched: z.boolean().optional(),
  extra: z.record(z.string(), z.unknown()).optional(),
});

export async function PUT(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requireSession();
    const body = updateSchema.parse(await req.json());

    const existing = await prisma.userPreference.findUnique({ where: { userId: session.id } });
    let mergedExtra: Record<string, unknown> = {};
    if (existing?.data) {
      try {
        mergedExtra = JSON.parse(existing.data) as Record<string, unknown>;
      } catch {
        mergedExtra = {};
      }
    }
    if (body.extra) {
      mergedExtra = { ...mergedExtra, ...body.extra };
    }

    const saved = await prisma.userPreference.upsert({
      where: { userId: session.id },
      update: {
        ...(body.theme !== undefined ? { theme: body.theme } : {}),
        ...(body.locale !== undefined ? { locale: body.locale } : {}),
        ...(body.notifyTask !== undefined ? { notifyTask: body.notifyTask } : {}),
        ...(body.notifyKas !== undefined ? { notifyKas: body.notifyKas } : {}),
        ...(body.notifySched !== undefined ? { notifySched: body.notifySched } : {}),
        ...(body.extra !== undefined ? { data: JSON.stringify(mergedExtra) } : {}),
      },
      create: {
        userId: session.id,
        theme: body.theme ?? "light",
        locale: body.locale ?? "id",
        notifyTask: body.notifyTask ?? true,
        notifyKas: body.notifyKas ?? true,
        notifySched: body.notifySched ?? true,
        data: JSON.stringify(mergedExtra),
      },
    });

    return jsonOk({
      theme: saved.theme,
      locale: saved.locale,
      notifyTask: saved.notifyTask,
      notifyKas: saved.notifyKas,
      notifySched: saved.notifySched,
      extra: mergedExtra,
    });
  } catch (err) {
    return handleApiError(err);
  }
}