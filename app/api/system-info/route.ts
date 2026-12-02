import pkg from "../../../package.json";
import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { handleApiError, jsonOk } from "@/app/lib/server/api";

/** Versi aplikasi dari package.json dan status koneksi database yang sebenarnya. */
export async function GET() {
  try {
    await requireSession();

    let database: "connected" | "disconnected" = "disconnected";
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = "connected";
    } catch {
      database = "disconnected";
    }

    return jsonOk({
      version: pkg.version,
      database,
      engine: "SQLite",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
