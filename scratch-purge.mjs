import "dotenv/config";
import { createClient } from "@libsql/client";

const db = createClient({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});

const adminEmail = (process.env.ADMIN_EMAIL?.trim() || "admin@portal.local").toLowerCase();
const adminRows = await db.execute({
  sql: "SELECT id FROM User WHERE email = ?",
  args: [adminEmail],
});
const admin = adminRows.rows[0];
if (!admin) throw new Error(`Admin ${adminEmail} tidak ditemukan`);

console.log("Menghapus seluruh data demo...");

const deletes = [
  "AnnouncementRead",
  "Notification",
  "TaskStatus",
  "Task",
  "Material",
  "MaterialFolder",
  "Schedule",
  "CoursePJ",
  "Course",
  "Announcement",
  "Agenda",
  "PicketDuty",
  "Attendance",
  "KasPayment",
  "KasExpense",
  "ClassInfo",
  "KasSetting",
];

for (const table of deletes) {
  await db.execute(`DELETE FROM "${table}"`);
}

await db.execute({
  sql: "DELETE FROM UserRole WHERE userId <> ?",
  args: [admin.id],
});
await db.execute({
  sql: "DELETE FROM User WHERE id <> ?",
  args: [admin.id],
});

const tables = [
  "User",
  "UserRole",
  "Role",
  "Permission",
  "RolePermission",
  "UserPreference",
  "Course",
  "CoursePJ",
  "Schedule",
  "Task",
  "TaskStatus",
  "MaterialFolder",
  "Material",
  "Announcement",
  "AnnouncementRead",
  "Notification",
  "Attendance",
  "PicketDuty",
  "KasSetting",
  "KasPayment",
  "KasExpense",
  "Agenda",
  "ClassInfo",
];

for (const table of tables) {
  const res = await db.execute(`SELECT COUNT(*) AS n FROM "${table}"`);
  console.log(`${table}: ${res.rows[0].n}`);
}
