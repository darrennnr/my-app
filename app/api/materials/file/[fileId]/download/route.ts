import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { handleApiError, jsonError } from "@/app/lib/server/api";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  try {
    await requireSession();
    const { fileId } = await context.params;
    const item = await prisma.material.findUnique({
      where: { id: fileId },
      include: { folder: true },
    });
    if (!item) return jsonError("Berkas tidak ditemukan", 404);
    if (!item.fileContent || !item.fileContent.startsWith("data:")) {
      return jsonError("Berkas asli belum tersedia untuk materi ini", 404);
    }

    const commaIdx = item.fileContent.indexOf(",");
    if (commaIdx === -1) return jsonError("Berkas materi tidak valid", 422);

    const safeName = (item.fileName || item.title).replace(/["\r\n]/g, "");
    const meta = item.fileContent.slice(5, commaIdx);
    const mime = meta.split(";")[0] || "application/octet-stream";
    const raw = item.fileContent.slice(commaIdx + 1);
    const buf = meta.includes(";base64")
      ? Buffer.from(raw, "base64")
      : Buffer.from(decodeURIComponent(raw), "utf8");

    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `attachment; filename="${safeName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
