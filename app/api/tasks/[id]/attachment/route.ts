import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { handleApiError, jsonError } from "@/app/lib/server/api";

/** Sajikan berkas lampiran asli yang tersimpan di database. */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await context.params;
    const task = await prisma.task.findUnique({
      where: { id },
      select: { title: true, fileName: true, fileMime: true, fileContent: true },
    });
    if (!task) return jsonError("Tugas tidak ditemukan", 404);
    if (!task.fileContent || !task.fileContent.startsWith("data:")) {
      return jsonError("Lampiran asli belum tersedia untuk tugas ini", 404);
    }

    const commaIdx = task.fileContent.indexOf(",");
    if (commaIdx === -1) return jsonError("Berkas lampiran tidak valid", 422);

    const meta = task.fileContent.slice(5, commaIdx);
    const mime = task.fileMime || meta.split(";")[0] || "application/octet-stream";
    const raw = task.fileContent.slice(commaIdx + 1);
    const buf = meta.includes(";base64")
      ? Buffer.from(raw, "base64")
      : Buffer.from(decodeURIComponent(raw), "utf8");

    const safeName = (task.fileName || `${task.title}.bin`).replace(/["\r\n]/g, "");
    const inline = req.nextUrl.searchParams.get("inline") === "1";

    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safeName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
