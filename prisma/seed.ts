import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});

const prisma = new PrismaClient({ adapter });

const PERMISSIONS = [
  { code: "user.manage", description: "Kelola akun & role" },
  { code: "role.manage", description: "Kelola role & permission" },
  { code: "course.manage", description: "Kelola mata kuliah" },
  { code: "schedule.manage", description: "Kelola jadwal" },
  { code: "task.manage", description: "Kelola tugas" },
  { code: "material.manage", description: "Kelola materi" },
  { code: "announcement.manage", description: "Kelola pengumuman" },
  { code: "kas.manage", description: "Kelola kas & iuran" },
  { code: "kas.view", description: "Lihat kas" },
  { code: "attendance.manage", description: "Kelola absensi" },
  { code: "picket.manage", description: "Kelola piket" },
  { code: "agenda.manage", description: "Kelola agenda" },
  { code: "data.export", description: "Export / backup data" },
];

const ROLES: { name: string; description: string; perms: string[] }[] = [
  {
    name: "ADMIN",
    description: "Administrator sistem",
    perms: PERMISSIONS.map((p) => p.code),
  },
  {
    name: "KETUA_KELAS",
    description: "Ketua / Komting kelas",
    perms: [
      "schedule.manage",
      "task.manage",
      "material.manage",
      "announcement.manage",
      "attendance.manage",
      "agenda.manage",
      "kas.view",
      "course.manage",
    ],
  },
  {
    name: "SEKRETARIS",
    description: "Sekretaris kelas",
    perms: [
      "announcement.manage",
      "agenda.manage",
      "attendance.manage",
      "schedule.manage",
      "kas.view",
    ],
  },
  {
    name: "BENDAHARA",
    description: "Bendahara kelas",
    perms: ["kas.manage", "kas.view"],
  },
  {
    name: "PJ_MK",
    description: "Penanggung jawab mata kuliah",
    perms: ["task.manage", "material.manage", "schedule.manage", "kas.view"],
  },
  {
    name: "KOORD_PIKET",
    description: "Koordinator piket",
    perms: ["picket.manage", "kas.view"],
  },
  {
    name: "MAHASISWA",
    description: "Mahasiswa biasa",
    perms: ["kas.view"],
  },
];

/**
 * Bootstrap database: hanya RBAC (role & permission) dan satu akun admin.
 * Tidak ada data contoh/dummy. Data akademik real diisi lewat aplikasi.
 */
async function main() {
  const adminPass = process.env.ADMIN_PASSWORD?.trim();
  if (!adminPass || adminPass.length < 8) {
    throw new Error(
      "ADMIN_PASSWORD wajib diatur di .env / environment (minimal 8 karakter) sebelum menjalankan seed.",
    );
  }

  const adminEmail = (process.env.ADMIN_EMAIL?.trim() || "admin@portal.local").toLowerCase();
  const adminName = process.env.ADMIN_NAME?.trim() || "Administrator";

  console.log("Bootstrap database: role, permission, dan akun admin...");

  // 1. Permissions
  for (const p of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: { description: p.description },
      create: p,
    });
  }

  // 2. Roles & RolePermissions
  const roleMap: Record<string, string> = {};
  const allPerms = await prisma.permission.findMany();
  const permByCode = new Map(allPerms.map((p) => [p.code, p.id]));

  for (const r of ROLES) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: { name: r.name, description: r.description },
    });
    roleMap[r.name] = role.id;

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    for (const code of r.perms) {
      const permId = permByCode.get(code);
      if (permId) {
        await prisma.rolePermission.create({
          data: { roleId: role.id, permissionId: permId },
        });
      }
    }
  }

  // 3. Akun admin (create-only: jangan menimpa password/nama yang sudah diubah)
  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPass, 12),
        name: adminName,
        nickname: adminName.split(" ")[0],
        mustChangePassword: false,
      },
    });
    console.log(`Akun admin dibuat: ${adminEmail}`);
  }

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: roleMap["ADMIN"] } },
    update: {},
    create: { userId: admin.id, roleId: roleMap["ADMIN"] },
  });

  console.log("Bootstrap selesai. Tidak ada data contoh yang dimasukkan.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
