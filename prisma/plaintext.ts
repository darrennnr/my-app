import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" }),
});

async function main() {
  const users = await prisma.user.findMany();
  for (const u of users) {
    // admin: pakai ADMIN_PASSWORD, mahasiswa: pakai NRP
    const plain = u.email === "admin@portal.local" ? process.env.ADMIN_PASSWORD : u.nrp;
    if (!plain) continue;
    await prisma.user.update({
      where: { id: u.id },
      data: { passwordHash: plain, tokenVersion: { increment: 1 } },
    });
    console.log("OK:", u.email);
  }
}

main().finally(() => prisma.$disconnect());