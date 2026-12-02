import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireRole } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";
import { parseWibDateTimeInput } from "@/app/lib/dates";

/**
 * Identitas kelas dibaca langsung dari tabel ClassInfo.
 * Endpoint GET publik karena halaman login juga menampilkan nama kelas
 * sebelum pengguna memiliki sesi. Perubahan hanya untuk ADMIN.
 */
export async function GET() {
  try {
    const classInfo = await prisma.classInfo.findUnique({ where: { id: 1 } });
    return jsonOk(classInfo);
  } catch (err) {
    return handleApiError(err);
  }
}

const classInfoSchema = z.object({
  name: z.string().trim().min(1, "Nama kelas wajib diisi").max(80),
  semester: z.string().trim().min(1, "Semester wajib diisi").max(40),
  academicYear: z.string().trim().min(1, "Tahun akademik wajib diisi").max(20),
  semesterStart: z.string().trim().optional().nullable(),
  utsDate: z.string().trim().optional().nullable(),
});

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await requireRole("ADMIN");
    const body = classInfoSchema.parse(await req.json());

    const parseDate = (value: string | null | undefined, label: string) => {
      if (!value) return null;
      const date = parseWibDateTimeInput(value);
      if (Number.isNaN(date.getTime())) {
        throw new Error(`${label} tidak valid`);
      }
      return date;
    };

    let semesterStart: Date | null;
    let utsDate: Date | null;
    try {
      semesterStart = parseDate(body.semesterStart, "Tanggal mulai semester");
      utsDate = parseDate(body.utsDate, "Tanggal UTS");
    } catch (err) {
      return jsonError(err instanceof Error ? err.message : "Tanggal tidak valid", 400);
    }

    const data = {
      name: body.name,
      semester: body.semester,
      academicYear: body.academicYear,
      semesterStart,
      utsDate,
    };

    const updated = await prisma.classInfo.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data },
    });

    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
