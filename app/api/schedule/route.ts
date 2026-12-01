import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession, requirePermission } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export async function GET() {
  try {
    const session = await requireSession();
    const [items, openTasks] = await Promise.all([
      prisma.schedule.findMany({
        where: { isActive: true },
        include: { course: true },
        orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
      }),
      prisma.task.findMany({
        where: { status: "open", courseId: { not: null } },
        select: {
          id: true,
          courseId: true,
          statuses: { where: { userId: session.id }, select: { status: true } },
        },
      }),
    ]);

    const taskByCourse = new Map<string, { count: number; pending: number }>();
    for (const t of openTasks) {
      if (!t.courseId) continue;
      const cur = taskByCourse.get(t.courseId) ?? { count: 0, pending: 0 };
      cur.count += 1;
      const isDone = t.statuses[0]?.status === "done";
      if (!isDone) cur.pending += 1;
      taskByCourse.set(t.courseId, cur);
    }

    return jsonOk(
      items.map((item) => {
        const taskInfo = item.courseId ? taskByCourse.get(item.courseId) : undefined;
        const taskIndicator =
          taskInfo && taskInfo.count > 0
            ? taskInfo.pending > 0
              ? "bad"
              : "ok"
            : null;
        return {
          ...item,
          taskCount: taskInfo?.count ?? 0,
          taskIndicator,
        };
      })
    );
  } catch (err) {
    return handleApiError(err);
  }
}

const schema = z.object({
  title: z.string().trim().min(1, "Nama mata kuliah wajib diisi").max(150),
  courseId: z.string().optional().nullable(),
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(TIME_RE, "Format jam mulai harus HH:MM"),
  endTime: z.string().regex(TIME_RE, "Format jam selesai harus HH:MM"),
  room: z.string().trim().max(100).optional().nullable(),
  lecturer: z.string().trim().max(120).optional().nullable(),
  mode: z.enum(["Luring", "Daring"]).optional(),
  type: z.enum(["kuliah", "praktikum", "rapat", "agenda"]).optional(),
  notes: z.string().trim().max(300).optional().nullable(),
  color: z.enum(["blue", "peach", "pink", "green"]).optional().nullable(),
});

async function findScheduleClash(
  dayOfWeek: number,
  startTime: string,
  endTime: string,
  excludeId?: string
) {
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);
  const sameDay = await prisma.schedule.findMany({
    where: {
      isActive: true,
      dayOfWeek,
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
  });
  return sameDay.find((o) => {
    const oStart = timeToMinutes(o.startTime);
    const oEnd = timeToMinutes(o.endTime);
    return startMin < oEnd && endMin > oStart;
  });
}

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("schedule.manage");
    const body = schema.parse(await req.json());

    const startMin = timeToMinutes(body.startTime);
    const endMin = timeToMinutes(body.endTime);
    if (startMin < 7 * 60 || endMin > 18 * 60) {
      return jsonError("Jam jadwal harus di antara 07:00 dan 18:00", 400);
    }
    if (endMin <= startMin) {
      return jsonError("Jam selesai harus setelah jam mulai", 400);
    }

    const clash = await findScheduleClash(body.dayOfWeek, body.startTime, body.endTime);
    if (clash) {
      return jsonError(
        `Bentrok dengan ${clash.title} (${clash.startTime} - ${clash.endTime})`,
        409
      );
    }

    const item = await prisma.schedule.create({
      data: {
        title: body.title,
        courseId: body.courseId || null,
        dayOfWeek: body.dayOfWeek,
        startTime: body.startTime,
        endTime: body.endTime,
        room: body.room || null,
        lecturer: body.lecturer || null,
        mode: body.mode || "Luring",
        type: body.type || "kuliah",
        notes: body.notes || null,
        color: body.color || "blue",
      },
      include: { course: true },
    });
    return jsonOk(item, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("schedule.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID jadwal wajib diisi", 400);

    const existing = await prisma.schedule.findUnique({ where: { id } });
    if (!existing) return jsonError("Jadwal tidak ditemukan", 404);

    const body = schema.partial().parse(await req.json());
    const nextDay = body.dayOfWeek ?? existing.dayOfWeek;
    const nextStart = body.startTime ?? existing.startTime;
    const nextEnd = body.endTime ?? existing.endTime;

    const startMin = timeToMinutes(nextStart);
    const endMin = timeToMinutes(nextEnd);
    if (startMin < 7 * 60 || endMin > 18 * 60) {
      return jsonError("Jam jadwal harus di antara 07:00 dan 18:00", 400);
    }
    if (endMin <= startMin) {
      return jsonError("Jam selesai harus setelah jam mulai", 400);
    }

    const clash = await findScheduleClash(nextDay, nextStart, nextEnd, id);
    if (clash) {
      return jsonError(
        `Bentrok dengan ${clash.title} (${clash.startTime} - ${clash.endTime})`,
        409
      );
    }

    const updated = await prisma.schedule.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.courseId !== undefined ? { courseId: body.courseId || null } : {}),
        ...(body.dayOfWeek !== undefined ? { dayOfWeek: body.dayOfWeek } : {}),
        ...(body.startTime !== undefined ? { startTime: body.startTime } : {}),
        ...(body.endTime !== undefined ? { endTime: body.endTime } : {}),
        ...(body.room !== undefined ? { room: body.room || null } : {}),
        ...(body.lecturer !== undefined ? { lecturer: body.lecturer || null } : {}),
        ...(body.mode !== undefined ? { mode: body.mode } : {}),
        ...(body.type !== undefined ? { type: body.type } : {}),
        ...(body.notes !== undefined ? { notes: body.notes || null } : {}),
        ...(body.color !== undefined ? { color: body.color || "blue" } : {}),
      },
      include: { course: true },
    });

    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("schedule.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID jadwal wajib diisi", 400);

    await prisma.schedule.delete({ where: { id } });
    return jsonOk({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
