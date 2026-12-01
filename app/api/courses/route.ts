import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { handleApiError, jsonOk } from "@/app/lib/server/api";

export async function GET() {
  try {
    await requireSession();
    const courses = await prisma.course.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
    return jsonOk(courses);
  } catch (err) {
    return handleApiError(err);
  }
}
