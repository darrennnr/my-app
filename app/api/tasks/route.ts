import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession, requirePermission } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";
import { formatIndoDateWib, parseWibDateTimeInput } from "@/app/lib/dates";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    const canManage =
      session.roles.includes("ADMIN") || session.permissions.includes("task.manage");
    const includeAll =
      canManage && req.nextUrl.searchParams.get("allStatuses") === "1";

    const tasks = await prisma.task.findMany({
      include: {
        course: true,
        statuses: includeAll ? true : { where: { userId: session.id } },
      },
      orderBy: { dueAt: "asc" },
    });

    return jsonOk(
      tasks.map((t) => {
        const { fileContent, ...task } = t;
        const myRecord = t.statuses.find((s) => s.userId === session.id);
        return {
          ...task,
          hasAttachment: Boolean(fileContent),
          myStatus: myRecord?.status ?? "pending",
          mySubmittedAt: myRecord?.submittedAt ?? null,
          myFileName: myRecord?.fileName ?? null,
          myNote: myRecord?.note ?? null,
        };
      })
    );
  } catch (err) {
    return handleApiError(err);
  }
}

const createSchema = z.object({
  title: z.string().trim().min(1, "Judul tugas wajib diisi").max(200),
  courseId: z.string().optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
  dosen: z.string().trim().max(120).optional().nullable(),
  type: z.enum(["Individu", "Kelompok"]).optional(),
  openedAt: z.string().optional().nullable(),
  dueAt: z.string().min(1, "Tenggat tugas wajib diisi"),
  fileName: z.string().trim().max(200).optional().nullable(),
  fileMime: z.string().trim().max(120).optional().nullable(),
  fileContent: z.string().max(2_100_000).optional().nullable(), // data URL berkas asli (maks ~1,5 MB)
  status: z.enum(["open", "closed"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requirePermission("task.manage");
    const body = createSchema.parse(await req.json());

    const dueDate = parseWibDateTimeInput(body.dueAt);
    if (Number.isNaN(dueDate.getTime())) {
      return jsonError("Format tanggal tenggat tidak valid", 400);
    }

    const openedDate = body.openedAt ? parseWibDateTimeInput(body.openedAt) : new Date();
    if (Number.isNaN(openedDate.getTime())) {
      return jsonError("Format tanggal dibuka tidak valid", 400);
    }

    const task = await prisma.task.create({
      data: {
        title: body.title,
        courseId: body.courseId || null,
        description: body.description || null,
        dosen: body.dosen || null,
        type: body.type || "Individu",
        dueAt: dueDate,
        openedAt: openedDate,
        fileName: body.fileContent ? body.fileName || null : null,
        fileMime: body.fileContent ? body.fileMime || null : null,
        fileContent: body.fileContent || null,
        status: body.status || "open",
        createdById: session.id,
      },
      include: { course: true },
    });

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
          title: `Tugas baru: ${task.title}`,
          body: `Tenggat: ${formatIndoDateWib(task.dueAt)}`,
          type: "tugas",
          link: `/tugas/${task.id}`,
          isImportant: false,
        })),
      });
    }

    const { fileContent, ...taskData } = task;
    return jsonOk(
      { ...taskData, hasAttachment: Boolean(fileContent), statuses: [], myStatus: "pending" },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("task.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID tugas wajib diisi", 400);

    const body = createSchema.partial().parse(await req.json());
    const data: Record<string, unknown> = {};
    if (body.title !== undefined) data.title = body.title;
    if (body.courseId !== undefined) data.courseId = body.courseId || null;
    if (body.description !== undefined) data.description = body.description || null;
    if (body.dosen !== undefined) data.dosen = body.dosen || null;
    if (body.type !== undefined) data.type = body.type;
    if (body.fileName !== undefined) data.fileName = body.fileName || null;
    if (body.fileMime !== undefined) data.fileMime = body.fileMime || null;
    if (body.fileContent !== undefined) data.fileContent = body.fileContent || null;
    if (body.status !== undefined) data.status = body.status;
    if (body.dueAt !== undefined) {
      const d = parseWibDateTimeInput(body.dueAt);
      if (Number.isNaN(d.getTime())) return jsonError("Format tanggal tenggat tidak valid", 400);
      data.dueAt = d;
    }
    if (body.openedAt !== undefined) {
      if (body.openedAt === null || body.openedAt === "") {
        data.openedAt = null;
      } else {
        const d = parseWibDateTimeInput(body.openedAt);
        if (Number.isNaN(d.getTime())) return jsonError("Format tanggal dibuka tidak valid", 400);
        data.openedAt = d;
      }
    }

    const updated = await prisma.task.update({
      where: { id },
      data,
      include: { course: true },
    });
    const { fileContent, ...taskData } = updated;
    return jsonOk({ ...taskData, hasAttachment: Boolean(fileContent) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("task.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID tugas wajib diisi", 400);

    await prisma.task.delete({ where: { id } });
    return jsonOk({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
