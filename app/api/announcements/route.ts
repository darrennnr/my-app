import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession, requirePermission } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

export async function GET() {
  try {
    const session = await requireSession();
    const items = await prisma.announcement.findMany({
      include: {
        createdBy: { select: { id: true, name: true, roles: { include: { role: true } } } },
        reads: { where: { userId: session.id }, select: { readAt: true } },
      },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
    });

    return jsonOk(
      items.map((a) => ({
        id: a.id,
        title: a.title,
        body: a.body,
        category: a.category,
        priority: a.priority,
        isPinned: a.isPinned,
        whenText: a.whenText,
        place: a.place,
        publishedAt: a.publishedAt,
        author: a.createdBy?.name ?? "Pengurus Kelas",
        read: a.reads.length > 0,
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

const createSchema = z.object({
  title: z.string().trim().min(1, "Judul pengumuman wajib diisi").max(180),
  body: z.string().trim().min(1, "Isi pengumuman wajib diisi").max(3000),
  category: z.enum(["Akademik", "Kegiatan", "Kas", "Umum"]).default("Umum"),
  priority: z.enum(["low", "normal", "high"]).default("normal"),
  isPinned: z.boolean().default(false),
  whenText: z.string().trim().max(150).optional().nullable(),
  place: z.string().trim().max(150).optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requirePermission("announcement.manage");
    const body = createSchema.parse(await req.json());

    const item = await prisma.announcement.create({
      data: {
        title: body.title,
        body: body.body,
        category: body.category,
        priority: body.priority,
        isPinned: body.isPinned,
        whenText: body.whenText || null,
        place: body.place || null,
        createdById: session.id,
      },
    });

    // Pembuat langsung dianggap sudah membaca
    await prisma.announcementRead.create({
      data: { announcementId: item.id, userId: session.id },
    });

    const recipients = await prisma.user.findMany({
      where: {
        isActive: true,
        roles: { some: { role: { name: { not: "ADMIN" } } } },
      },
      select: { id: true },
    });
    if (recipients.length) {
      await prisma.notification.createMany({
        data: recipients.map((s) => ({
          userId: s.id,
          title: `Pengumuman: ${item.title}`,
          body: item.body.slice(0, 140),
          type: "pengumuman",
          link: "/pengumuman",
          isImportant: item.priority === "high",
        })),
      });
    }

    return jsonOk(
      {
        ...item,
        author: session.name,
        read: true,
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}

const patchSchema = z.object({
  id: z.string().min(1),
  read: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  title: z.string().trim().min(1).max(180).optional(),
  body: z.string().trim().min(1).max(3000).optional(),
  category: z.enum(["Akademik", "Kegiatan", "Kas", "Umum"]).optional(),
  priority: z.enum(["low", "normal", "high"]).optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requireSession();
    const body = patchSchema.parse(await req.json());

    const exists = await prisma.announcement.findUnique({ where: { id: body.id } });
    if (!exists) return jsonError("Pengumuman tidak ditemukan", 404);

    if (body.read !== undefined) {
      if (body.read) {
        await prisma.announcementRead.upsert({
          where: { announcementId_userId: { announcementId: body.id, userId: session.id } },
          update: {},
          create: { announcementId: body.id, userId: session.id },
        });
      } else {
        await prisma.announcementRead.deleteMany({
          where: { announcementId: body.id, userId: session.id },
        });
      }
    }

    const hasManageFields =
      body.isPinned !== undefined ||
      body.title !== undefined ||
      body.body !== undefined ||
      body.category !== undefined ||
      body.priority !== undefined;

    if (hasManageFields) {
      await requirePermission("announcement.manage");
      await prisma.announcement.update({
        where: { id: body.id },
        data: {
          ...(body.isPinned !== undefined ? { isPinned: body.isPinned } : {}),
          ...(body.title !== undefined ? { title: body.title } : {}),
          ...(body.body !== undefined ? { body: body.body } : {}),
          ...(body.category !== undefined ? { category: body.category } : {}),
          ...(body.priority !== undefined ? { priority: body.priority } : {}),
        },
      });
    }

    return jsonOk({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("announcement.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID pengumuman wajib diisi", 400);

    await prisma.announcement.delete({ where: { id } });
    return jsonOk({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
