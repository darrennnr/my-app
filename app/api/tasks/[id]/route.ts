import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        course: true,
        statuses: { where: { userId: session.id } },
      },
    });
    if (!task) return jsonError("Tugas tidak ditemukan", 404);

    const { fileContent, ...taskData } = task;
    const myRecord = task.statuses[0] ?? null;
    return jsonOk({
      ...taskData,
      hasAttachment: Boolean(fileContent),
      myStatus: myRecord?.status ?? "pending",
      mySubmittedAt: myRecord?.submittedAt ?? null,
      myFileName: myRecord?.fileName ?? null,
      myNote: myRecord?.note ?? null,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const submitSchema = z.object({
  status: z.enum(["done", "pending"]).default("done"),
  fileName: z.string().trim().max(200).optional().nullable(),
  note: z.string().trim().max(500).optional().nullable(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(req);
    const session = await requireSession();
    const { id } = await context.params;

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) return jsonError("Tugas tidak ditemukan", 404);

    const body = submitSchema.parse(await req.json());
    const isDone = body.status === "done";

    const record = await prisma.taskStatus.upsert({
      where: { taskId_userId: { taskId: id, userId: session.id } },
      update: {
        status: body.status,
        submittedAt: isDone ? new Date() : null,
        fileName: body.fileName ?? null,
        note: body.note ?? null,
      },
      create: {
        taskId: id,
        userId: session.id,
        status: body.status,
        submittedAt: isDone ? new Date() : null,
        fileName: body.fileName ?? null,
        note: body.note ?? null,
      },
    });

    return jsonOk(record);
  } catch (err) {
    return handleApiError(err);
  }
}
