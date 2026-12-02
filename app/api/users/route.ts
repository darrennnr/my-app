import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/server/db";
import { requirePermission, hashPassword } from "@/app/lib/server/auth";
import { assertSameOrigin, handleApiError, jsonOk, jsonError } from "@/app/lib/server/api";

export async function GET() {
  try {
    await requirePermission("user.manage");
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        nrp: true,
        nickname: true,
        isActive: true,
        mustChangePassword: true,
        createdAt: true,
        roles: { include: { role: true } },
        _count: { select: { kasPayments: true } },
      },
      orderBy: { name: "asc" },
    });
    return jsonOk(
      users.map(({ _count, ...u }) => ({
        ...u,
        roles: u.roles.map((r) => r.role.name),
        kasPaymentCount: _count.kasPayments,
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

const createSchema = z.object({
  email: z.string().trim().email("Email tidak valid").max(120),
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  nrp: z.string().trim().max(30).optional().nullable(),
  password: z.string().min(6, "Password minimal 6 karakter").max(128),
  roles: z.array(z.string().trim()).min(1).optional(),
});

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requirePermission("user.manage");
    const body = createSchema.parse(await req.json());

    const emailLower = body.email.toLowerCase();
    const nrpClean = body.nrp?.trim() ? body.nrp.trim() : null;

    if (body.roles?.includes("ADMIN") && !session.roles.includes("ADMIN")) {
      return jsonError("Hanya admin yang dapat memberikan role ADMIN", 403);
    }

    let targetRoleIds: string[] = [];
    if (body.roles?.length) {
      const uniqueRoles = Array.from(new Set(body.roles));
      const foundRoles = await prisma.role.findMany({ where: { name: { in: uniqueRoles } } });
      if (foundRoles.length !== uniqueRoles.length) {
        return jsonError("Role tidak valid", 400);
      }
      targetRoleIds = foundRoles.map((r) => r.id);
    } else {
      const mhs = await prisma.role.findUnique({ where: { name: "MAHASISWA" } });
      if (mhs) targetRoleIds = [mhs.id];
    }

    const exists = await prisma.user.findUnique({ where: { email: emailLower } });
    if (exists) return jsonError("Email sudah terdaftar", 409);

    if (nrpClean) {
      const nrpExists = await prisma.user.findUnique({ where: { nrp: nrpClean } });
      if (nrpExists) return jsonError("NRP sudah terdaftar", 409);
    }

    const passwordHash = await hashPassword(body.password);
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: emailLower,
          name: body.name,
          nrp: nrpClean,
          passwordHash,
          mustChangePassword: true,
          nickname: body.name.split(" ")[0],
        },
      });
      for (const roleId of targetRoleIds) {
        await tx.userRole.create({ data: { userId: created.id, roleId } });
      }
      return created;
    });

    return jsonOk({ id: user.id, email: user.email, name: user.name }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

const updateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().max(120).optional(),
  nrp: z.string().trim().max(30).optional().nullable(),
  password: z.string().min(6).max(128).optional(),
  roles: z.array(z.string().trim()).min(1, "Minimal satu role harus dipilih").optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requirePermission("user.manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return jsonError("ID akun wajib diisi", 400);

    const body = updateSchema.parse(await req.json());

    if (body.email) {
      const exists = await prisma.user.findFirst({
        where: { email: body.email.toLowerCase(), NOT: { id } },
      });
      if (exists) return jsonError("Email sudah digunakan akun lain", 409);
    }

    const nrpNormalized = body.nrp === undefined ? undefined : body.nrp?.trim() ? body.nrp.trim() : null;
    if (nrpNormalized) {
      const nrpExists = await prisma.user.findFirst({
        where: { nrp: nrpNormalized, NOT: { id } },
      });
      if (nrpExists) return jsonError("NRP sudah digunakan akun lain", 409);
    }

    if (body.roles?.includes("ADMIN") && !session.roles.includes("ADMIN")) {
      return jsonError("Hanya admin yang dapat memberikan role ADMIN", 403);
    }

    let uniqueRoles: string[] | undefined;
    if (body.roles) {
      uniqueRoles = Array.from(new Set(body.roles));
      const valid = await prisma.role.count({ where: { name: { in: uniqueRoles } } });
      if (valid !== uniqueRoles.length) return jsonError("Role tidak valid", 400);
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: { roles: { include: { role: true } } },
    });
    if (!user) return jsonError("Akun tidak ditemukan", 404);

    if (id === session.id && body.isActive === false) {
      return jsonError("Tidak dapat menonaktifkan akun sendiri", 400);
    }

    // Lindungi admin aktif terakhir agar sistem tidak terkunci
    const wasAdmin = user.roles.some((r) => r.role.name === "ADMIN");
    const removesAdmin = uniqueRoles !== undefined && !uniqueRoles.includes("ADMIN");
    const deactivates = body.isActive === false;
    if (wasAdmin && user.isActive && (removesAdmin || deactivates)) {
      const activeAdmins = await prisma.userRole.count({
        where: { role: { name: "ADMIN" }, user: { isActive: true } },
      });
      if (activeAdmins <= 1) {
        return jsonError("Tidak dapat menonaktifkan atau mencabut role admin aktif terakhir", 400);
      }
    }

    const shouldInvalidateTokens =
      body.password !== undefined || body.roles !== undefined || body.isActive !== undefined;

    const data: {
      name?: string;
      email?: string;
      nrp?: string | null;
      passwordHash?: string;
      isActive?: boolean;
      mustChangePassword?: boolean;
      tokenVersion?: { increment: number };
    } = {};

    if (body.name !== undefined) data.name = body.name;
    if (body.email !== undefined) data.email = body.email.toLowerCase();
    if (nrpNormalized !== undefined) data.nrp = nrpNormalized;
    if (body.password) {
      data.passwordHash = await hashPassword(body.password);
      data.mustChangePassword = true;
    }
    if (body.isActive !== undefined) data.isActive = body.isActive;
    if (shouldInvalidateTokens) data.tokenVersion = { increment: 1 };

    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id }, data });
      if (uniqueRoles) {
        const roles = await tx.role.findMany({ where: { name: { in: uniqueRoles } } });
        await tx.userRole.deleteMany({ where: { userId: id } });
        for (const role of roles) {
          await tx.userRole.create({ data: { userId: id, roleId: role.id } });
        }
      }
    });

    return jsonOk({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * DELETE /api/users?id=...
 *   - tanpa `permanent`: soft-delete (nonaktifkan akun, riwayat tetap terjaga)
 *   - `permanent=1`: hapus permanen, hanya untuk akun yang SUDAH nonaktif
 */
export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const session = await requirePermission("user.manage");
    const id = req.nextUrl.searchParams.get("id");
    const permanent = req.nextUrl.searchParams.get("permanent") === "1";
    if (!id) return jsonError("ID akun wajib diisi", 400);
    if (id === session.id) return jsonError("Tidak dapat menghapus akun sendiri", 400);

    const user = await prisma.user.findUnique({
      where: { id },
      include: { roles: { include: { role: true } } },
    });
    if (!user) return jsonError("Akun tidak ditemukan", 404);

    const isAdminUser = user.roles.some((r) => r.role.name === "ADMIN");

    if (permanent) {
      if (isAdminUser && !session.roles.includes("ADMIN")) {
        return jsonError("Hanya admin yang dapat menghapus akun ADMIN", 403);
      }
      if (user.isActive) {
        return jsonError("Nonaktifkan akun terlebih dahulu sebelum menghapus permanen", 400);
      }

      await prisma.$transaction(async (tx) => {
        // Data milik user ikut dihapus
        await tx.taskStatus.deleteMany({ where: { userId: id } });
        await tx.announcementRead.deleteMany({ where: { userId: id } });
        await tx.notification.deleteMany({ where: { userId: id } });
        await tx.attendance.deleteMany({ where: { userId: id } });
        await tx.picketDuty.deleteMany({ where: { userId: id } });
        await tx.kasPayment.deleteMany({ where: { userId: id } });
        await tx.coursePJ.deleteMany({ where: { userId: id } });
        await tx.userPreference.deleteMany({ where: { userId: id } });
        await tx.userRole.deleteMany({ where: { userId: id } });

        // Konten buatan user dipertahankan, hanya dilepas dari pembuatnya
        await tx.task.updateMany({ where: { createdById: id }, data: { createdById: null } });
        await tx.announcement.updateMany({ where: { createdById: id }, data: { createdById: null } });
        await tx.material.updateMany({ where: { uploadedById: id }, data: { uploadedById: null } });

        await tx.user.delete({ where: { id } });
      });

      return jsonOk({ deleted: true, permanent: true });
    }

    if (isAdminUser && user.isActive) {
      const admins = await prisma.userRole.count({
        where: { role: { name: "ADMIN" }, user: { isActive: true } },
      });
      if (admins <= 1) {
        return jsonError("Tidak dapat menghapus/menonaktifkan satu-satunya admin aktif", 400);
      }
    }

    // Soft-delete agar riwayat kas kelas, absensi, dan piket tetap terjaga
    await prisma.user.update({
      where: { id },
      data: {
        isActive: false,
        tokenVersion: { increment: 1 },
      },
    });

    return jsonOk({ deleted: true, softDeleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}