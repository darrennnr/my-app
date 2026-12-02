import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession, requirePermission } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

export async function GET() {
  try {
    await requireSession();
    const folders = await prisma.materialFolder.findMany({
      include: {
        course: true,
        _count: { select: { materials: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return jsonOk(
      folders.map((f) => ({
        id: f.id,
        title: f.title,
        dosen: f.dosen,
        semester: f.semester,
        courseId: f.courseId,
        courseName: f.course?.name ?? null,
        count: f._count.materials,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

const folderSchema = z.object({
  title: z.string().trim().min(1, "Judul folder materi wajib diisi").max(160),
  dosen: z.string().trim().min(1, "Nama dosen wajib diisi").max(120),
  courseId: z.string().optional().nullable(),
  semester: z.string().trim().max(40).optional(),
});

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("material.manage");
    const body = folderSchema.parse(await req.json());

    const created = await prisma.materialFolder.create({
      data: {
        title: body.title,
        dosen: body.dosen,
        courseId: body.courseId || null,
        ...(body.semester ? { semester: body.semester } : {}),
      },
      include: { _count: { select: { materials: true } } },
    });

    return jsonOk(
      {
        id: created.id,
        title: created.title,
        dosen: created.dosen,
        semester: created.semester,
        courseId: created.courseId,
        count: created._count.materials,
        createdAt: created.createdAt,
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("material.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID folder wajib diisi", 400);

    const body = folderSchema.partial().parse(await req.json());
    const updated = await prisma.materialFolder.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.dosen !== undefined ? { dosen: body.dosen } : {}),
        ...(body.courseId !== undefined ? { courseId: body.courseId || null } : {}),
        ...(body.semester ? { semester: body.semester } : {}),
      },
    });
    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("material.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID folder wajib diisi", 400);

    await prisma.materialFolder.delete({ where: { id } });
    return jsonOk({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
