import { NextRequest } from "next/server";
import { destroySession } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonOk } from "@/app/lib/server/api";

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    await destroySession();
    return jsonOk({ message: "Logged out" });
  } catch (err) {
    return handleApiError(err);
  }
}
