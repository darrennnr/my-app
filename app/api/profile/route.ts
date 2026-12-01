import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requireSession } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonError, jsonOk } from "@/app/lib/server/api";

export async function GET() {
  try {
    const session = await requireSession();
    const [profile, classInfo, roster] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.id },
        select: {
          id: true,
          email: true,
          name: true,
          nrp: true,
          nickname: true,
          avatarUrl: true,
          phone: true,
          address: true,
          hobby: true,
          organization: true,
          languages: true,
          social: true,
          studyProgram: true,
          faculty: true,
          batch: true,
          advisor: true,
          isActive: true,
          mustChangePassword: true,
          roles: { include: { role: true } },
        },
      }),
      prisma.classInfo.findUnique({ where: { id: 1 } }),
      prisma.user.findMany({
        where: {
          isActive: true,
          roles: { some: { role: { name: { not: "ADMIN" } } } },
        },
        select: {
          id: true,
          name: true,
          nrp: true,
          roles: { include: { role: true } },
        },
        orderBy: { name: "asc" },
      }),
    ]);

    if (!profile) return jsonError("Profil tidak ditemukan", 404);

    return jsonOk({
      profile: {
        ...profile,
        roles: profile.roles.map((r) => r.role.name),
      },
      classInfo: classInfo ?? {
        id: 1,
        name: "TRI B 2026",
        semester: "Semester 1",
        academicYear: "2026/2027",
        semesterStart: null,
        utsDate: null,
      },
      roster: roster.map((u) => ({
        id: u.id,
        name: u.name,
        nrp: u.nrp,
        roles: u.roles.map((r) => r.role.name),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

const updateSchema = z.object({
  nickname: z.string().trim().max(40).optional().nullable(),
  avatarUrl: z
    .string()
    .max(400_000, "Ukuran foto maksimal ~300 KB")
    .refine(
      (v) => v === "" || v.startsWith("data:image/") || v.startsWith("https://") || v.startsWith("/"),
      "Format foto tidak valid"
    )
    .optional()
    .nullable(),
  phone: z.string().trim().max(40).optional().nullable(),
  address: z.string().trim().max(200).optional().nullable(),
  hobby: z.string().trim().max(150).optional().nullable(),
  organization: z.string().trim().max(150).optional().nullable(),
  languages: z.string().trim().max(150).optional().nullable(),
  social: z.string().trim().max(100).optional().nullable(),
});

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requireSession();
    const body = updateSchema.parse(await req.json());

    const updated = await prisma.user.update({
      where: { id: session.id },
      data: {
        ...(body.nickname !== undefined ? { nickname: body.nickname || null } : {}),
        ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl || null } : {}),
        ...(body.phone !== undefined ? { phone: body.phone || null } : {}),
        ...(body.address !== undefined ? { address: body.address || null } : {}),
        ...(body.hobby !== undefined ? { hobby: body.hobby || null } : {}),
        ...(body.organization !== undefined ? { organization: body.organization || null } : {}),
        ...(body.languages !== undefined ? { languages: body.languages || null } : {}),
        ...(body.social !== undefined ? { social: body.social || null } : {}),
      },
      select: {
        id: true,
        nickname: true,
        avatarUrl: true,
        phone: true,
        address: true,
        hobby: true,
        organization: true,
        languages: true,
        social: true,
      },
    });

    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
