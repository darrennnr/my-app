import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession, requirePermission } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonOk, jsonError } from "@/app/lib/server/api";
import { parseWibDateTimeInput } from "@/app/lib/dates";

export async function GET() {
  try {
    await requireSession();
    return jsonOk(await prisma.agenda.findMany({ orderBy: { startAt: "asc" } }));
  } catch (err) {
    return handleApiError(err);
  }
}

const schema = z.object({
  title: z.string().trim().min(1, "Judul agenda wajib diisi").max(160),
  description: z.string().trim().max(1000).optional().nullable(),
  startAt: z.string().min(1, "Waktu mulai wajib diisi"),
  endAt: z.string().optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  type: z.enum(["rapat", "praktikum", "kegiatan", "kuliah"]).optional(),
  isAllDay: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("agenda.manage");
    const b = schema.parse(await req.json());
    const start = parseWibDateTimeInput(b.startAt);
    const end = b.endAt ? parseWibDateTimeInput(b.endAt) : null;
    if (Number.isNaN(start.getTime()) || (end && Number.isNaN(end.getTime()))) {
      return jsonError("Tanggal agenda tidak valid", 400);
    }
    if (end && end < start) {
      return jsonError("Waktu selesai tidak boleh sebelum waktu mulai", 400);
    }
    const created = await prisma.agenda.create({
      data: {
        title: b.title,
        description: b.description || null,
        startAt: start,
        endAt: end,
        location: b.location || null,
        type: b.type || "kegiatan",
        isAllDay: b.isAllDay ?? false,
      },
    });
    return jsonOk(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("agenda.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID agenda wajib diisi", 400);
    const b = schema.partial().parse(await req.json());

    const data: Record<string, unknown> = {};
    if (b.title !== undefined) data.title = b.title;
    if (b.description !== undefined) data.description = b.description || null;
    if (b.location !== undefined) data.location = b.location || null;
    if (b.type !== undefined) data.type = b.type;
    if (b.isAllDay !== undefined) data.isAllDay = b.isAllDay;
    if (b.startAt !== undefined) {
      const start = parseWibDateTimeInput(b.startAt);
      if (Number.isNaN(start.getTime())) return jsonError("Tanggal agenda tidak valid", 400);
      data.startAt = start;
    }
    if (b.endAt !== undefined) {
      if (!b.endAt) {
        data.endAt = null;
      } else {
        const end = parseWibDateTimeInput(b.endAt);
        if (Number.isNaN(end.getTime())) return jsonError("Tanggal agenda tidak valid", 400);
        data.endAt = end;
      }
    }

    return jsonOk(await prisma.agenda.update({ where: { id }, data }));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("agenda.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID agenda wajib diisi", 400);
    await prisma.agenda.delete({ where: { id } });
    return jsonOk({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
