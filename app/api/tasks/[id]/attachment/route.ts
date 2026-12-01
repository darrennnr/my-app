import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { handleApiError, jsonError } from "@/app/lib/server/api";
import { formatIndoFullDateTimeWib } from "@/app/lib/dates";

function sanitizeTextForPdf(input: string): string {
  return input.replace(/[^\x20-\x7E]/g, "-").replace(/[()\\]/g, "\\$&");
}

function buildSimplePdf(lines: string[]): Uint8Array {
  const textCmds = lines
    .map((line, i) => `${i === 0 ? "" : "0 -18 Td "}(${sanitizeTextForPdf(line)}) Tj`)
    .join("\n");
  const stream = `BT\n/F1 11 Tf\n50 760 Td\n${textCmds}\nET\n`;
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
    `4 0 obj << /Length ${Buffer.byteLength(stream, "utf8")} >> stream\n${stream}endstream\nendobj\n`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return new Uint8Array(Buffer.from(pdf, "utf8"));
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireSession();
    const { id } = await context.params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: { course: true },
    });
    if (!task) return jsonError("Tugas tidak ditemukan", 404);

    const fileName = (task.fileName || "Lampiran_Tugas.pdf").replace(/["\r\n]/g, "");
    const lines = [
      "PORTAL AKADEMIK - LAMPIRAN TUGAS",
      `Judul   : ${task.title}`,
      `Matkul  : ${task.course?.name ?? "-"}`,
      `Dosen   : ${task.dosen ?? task.course?.lecturer ?? "-"}`,
      `Tenggat : ${formatIndoFullDateTimeWib(task.dueAt)}`,
      "------------------------------------------------------------",
      ...(task.description ? task.description.match(/.{1,78}/g) ?? [] : ["Ikuti instruksi tugas pada halaman detail."]),
    ];

    const bytes = buildSimplePdf(lines);
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName.endsWith(".pdf") ? fileName : `${fileName}.pdf`}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
