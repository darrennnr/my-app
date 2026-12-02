import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession, requirePermission } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await context.params;
    const folder = await prisma.materialFolder.findUnique({
      where: { id },
      include: {
        course: true,
        materials: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            title: true,
            description: true,
            fileName: true,
            fileUrl: true,
            fileKind: true,
            fileSize: true,
            category: true,
            fileContent: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });
    if (!folder) return jsonError("Folder materi tidak ditemukan", 404);
    return jsonOk({
      ...folder,
      materials: folder.materials.map(({ fileContent, ...item }) => ({
        ...item,
        hasContent: Boolean(fileContent),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const fileSchema = z.object({
  title: z.string().trim().min(1, "Nama berkas wajib diisi").max(180),
  fileName: z.string().trim().min(1).max(200),
  fileKind: z.enum(["folder", "pdf", "doc", "img", "zip"]).default("doc"),
  fileSize: z.string().trim().max(40).optional(),
  category: z.string().trim().max(60).optional(),
  description: z.string().trim().max(500).optional(),
  fileContent: z.string().max(7_200_000).optional().nullable(), // data URL base64 (maks ~5 MB berkas asli)
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(req);
    const session = await requirePermission("material.manage");
    const { id } = await context.params;

    const folder = await prisma.materialFolder.findUnique({ where: { id } });
    if (!folder) return jsonError("Folder materi tidak ditemukan", 404);

    const body = fileSchema.parse(await req.json());
    const item = await prisma.material.create({
      data: {
        folderId: folder.id,
        courseId: folder.courseId,
        title: body.title,
        fileName: body.fileName,
        fileKind: body.fileKind,
        fileSize: body.fileSize || null,
        category: body.category || null,
        description: body.description || null,
        fileContent: body.fileContent || null,
        uploadedById: session.id,
      },
    });

    // Notifikasi ke mahasiswa aktif
    const students = await prisma.user.findMany({
      where: {
        isActive: true,
        roles: { some: { role: { name: { not: "ADMIN" } } } },
      },
      select: { id: true },
    });
    if (students.length) {
      await prisma.notification.createMany({
        data: students.map((s) => ({
          userId: s.id,
          title: `Materi baru: ${folder.title}`,
          body: `Berkas "${item.title}" telah diunggah.`,
          type: "materi",
          link: `/materi/${folder.id}`,
        })),
      });
    }

    return jsonOk(
      {
        id: item.id,
        title: item.title,
        fileName: item.fileName,
        fileKind: item.fileKind,
        fileSize: item.fileSize,
        category: item.category,
        createdAt: item.createdAt,
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(req);
    await requirePermission("material.manage");
    const { id } = await context.params;
    const fileId = req.nextUrl.searchParams.get("fileId");
    if (!fileId) return jsonError("ID berkas wajib diisi", 400);

    const deleted = await prisma.material.deleteMany({
      where: { id: fileId, folderId: id },
    });
    if (deleted.count === 0) return jsonError("Berkas tidak ditemukan", 404);
    return jsonOk({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
