import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requirePermission } from "@/app/lib/server/auth";
import {
  assertSameOrigin,
  handleApiError,
  jsonError,
  jsonOk,
} from "@/app/lib/server/api";
import { parseWibDateTimeInput } from "@/app/lib/dates";

/** Nilai netral saat kas belum pernah dikonfigurasi (bukan data contoh). */
const EMPTY_KAS_SETTING = {
  id: 1,
  weeklyFee: 0,
  initialBalance: 0,
  currentWeek: 1,
  totalWeeks: 1,
};

export async function GET() {
  try {
    await requirePermission(["kas.view", "kas.manage"]);
    const [setting, payments, expenses, users] = await Promise.all([
      prisma.kasSetting.findUnique({ where: { id: 1 } }),
      prisma.kasPayment.findMany({
        include: { user: { select: { id: true, name: true, nrp: true } } },
      }),
      prisma.kasExpense.findMany({ orderBy: { date: "asc" } }),
      prisma.user.findMany({
        where: {
          isActive: true,
          roles: { some: { role: { name: { not: "ADMIN" } } } },
        },
        select: { id: true, name: true, nrp: true },
        orderBy: [{ nrp: { sort: "asc", nulls: "last" } }, { name: "asc" }],
      }),
    ]);

    return jsonOk({
      setting: setting ?? EMPTY_KAS_SETTING,
      payments,
      expenses,
      users,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const paymentSchema = z.object({
  kind: z.literal("payment").optional(),
  userId: z.string().min(1),
  week: z.number().int().positive(),
  amount: z.number().int().positive().optional(),
  paid: z.boolean().optional(),
  note: z.string().trim().max(200).optional(),
});

const expenseSchema = z.object({
  kind: z.literal("expense"),
  date: z.string().min(1),
  note: z.string().trim().min(1, "Keterangan pengeluaran wajib diisi").max(200),
  category: z.string().trim().min(1).max(60),
  amount: z.number().int().positive("Nominal harus lebih dari 0"),
  tone: z.enum(["blue", "peach", "pink", "green"]).optional(),
});

const settingSchema = z.object({
  kind: z.literal("setting"),
  weeklyFee: z.number().int().positive().max(1_000_000),
  initialBalance: z.number().int().min(0).max(100_000_000),
  currentWeek: z.number().int().positive().max(52),
  totalWeeks: z.number().int().positive().max(52),
});

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requirePermission("kas.manage");
    const raw = await req.json();

    if (raw?.kind === "expense") {
      const body = expenseSchema.parse(raw);
      const date = parseWibDateTimeInput(body.date);
      if (Number.isNaN(date.getTime())) {
        return jsonError("Tanggal pengeluaran tidak valid", 400);
      }
      const created = await prisma.kasExpense.create({
        data: {
          date,
          note: body.note,
          category: body.category,
          amount: body.amount,
          tone: body.tone ?? "blue",
          recordedBy: session.id,
        },
      });
      return jsonOk(created, 201);
    }

    if (raw?.kind === "setting") {
      const body = settingSchema.parse(raw);
      if (body.currentWeek > body.totalWeeks) {
        return jsonError(
          "Minggu berjalan tidak boleh melebihi total minggu",
          400,
        );
      }
      const updated = await prisma.kasSetting.upsert({
        where: { id: 1 },
        update: {
          weeklyFee: body.weeklyFee,
          initialBalance: body.initialBalance,
          currentWeek: body.currentWeek,
          totalWeeks: body.totalWeeks,
        },
        create: {
          id: 1,
          weeklyFee: body.weeklyFee,
          initialBalance: body.initialBalance,
          currentWeek: body.currentWeek,
          totalWeeks: body.totalWeeks,
        },
      });
      return jsonOk(updated);
    }

    const body = paymentSchema.parse(raw);
    const [setting, targetUser] = await Promise.all([
      prisma.kasSetting.findUnique({ where: { id: 1 } }),
      prisma.user.findUnique({ where: { id: body.userId } }),
    ]);

    if (!targetUser || !targetUser.isActive) {
      return jsonError("Mahasiswa tidak ditemukan", 404);
    }

    if (!setting) {
      return jsonError(
        "Atur pengaturan kas terlebih dahulu sebelum mencatat iuran",
        400,
      );
    }

    const maxWeeks = setting.totalWeeks;
    const currentWeek = setting.currentWeek;
    const weeklyFee = setting.weeklyFee;

    if (body.week > maxWeeks || body.week > currentWeek) {
      return jsonError(
        `Pembayaran hanya dapat dilakukan untuk minggu 1 sampai ${currentWeek}`,
        400,
      );
    }

    if (body.paid === false) {
      await prisma.kasPayment.deleteMany({
        where: { userId: body.userId, week: body.week },
      });
      return jsonOk({ deleted: true, userId: body.userId, week: body.week });
    }

    const amount = body.amount ?? weeklyFee;
    if (amount !== weeklyFee) {
      return jsonError(`Nominal iuran harus sebesar Rp ${weeklyFee}`, 400);
    }

    const payment = await prisma.kasPayment.upsert({
      where: { userId_week: { userId: body.userId, week: body.week } },
      update: { amount, note: body.note, recordedBy: session.id },
      create: {
        userId: body.userId,
        week: body.week,
        amount,
        note: body.note,
        recordedBy: session.id,
      },
    });
    return jsonOk(payment, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requirePermission("kas.manage");
    const expenseId = req.nextUrl.searchParams.get("expenseId");
    if (expenseId) {
      await prisma.kasExpense.delete({ where: { id: expenseId } });
      return jsonOk({ deleted: true });
    }

    const userId = req.nextUrl.searchParams.get("userId");
    const week = Number(req.nextUrl.searchParams.get("week"));
    if (userId && Number.isInteger(week) && week > 0) {
      await prisma.kasPayment.deleteMany({ where: { userId, week } });
      return jsonOk({ deleted: true });
    }

    return jsonError("Parameter hapus kas tidak valid", 400);
  } catch (err) {
    return handleApiError(err);
  }
}
