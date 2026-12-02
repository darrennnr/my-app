import { prisma } from "@/app/lib/server/db";
import { handleApiError, jsonOk } from "@/app/lib/server/api";

/**
 * Identitas kelas dibaca langsung dari tabel ClassInfo.
 * Endpoint ini publik karena halaman login juga menampilkan nama kelas
 * sebelum pengguna memiliki sesi.
 */
export async function GET() {
  try {
    const classInfo = await prisma.classInfo.findUnique({ where: { id: 1 } });
    return jsonOk(classInfo);
  } catch (err) {
    return handleApiError(err);
  }
}
