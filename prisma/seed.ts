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

const LECTURERS = {
  math: "Dra. Rini Satiti, M. Si",
  algorithm: "Afifah Dwi Ramadhani, S.ST., M.TR.T",
  web: "A. Fauzi Makarim, M.TR.KOM.",
  digital: "Dr. Ir. Budi Santoso, M.T.",
  komunikasi: "Rizky Pratama, M.Kom.",
  agama: "Drs. H. Ahmad Fauzan, M.Ag.",
  pancasila: "Dr. Siti Aminah, M.Pd.",
  konsep: "Hendro Wibowo, S.Kom., M.T.",
};

type SeedStudent = {
  name: string;
  nrp: string;
  email: string;
  roles: string[];
};

const STUDENTS: SeedStudent[] = [
  {
    nrp: "2426600031",
    name: "Fauzan Supriyadi",
    email: "fauzan@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600032",
    name: "Elang Triwicaksana",
    email: "elang@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600033",
    name: "Danang Naufal Destian",
    email: "danang@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600034",
    name: "Christiano Marthinus Bagaskara",
    email: "christiano@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600035",
    name: "Fadhil Surya Permadi",
    email: "fadhil@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600036",
    name: "Nezha Putri Syahbila",
    email: "nezha@student.local",
    roles: ["BENDAHARA"],
  },
  {
    nrp: "2426600037",
    name: "Iqbal Maulana",
    email: "iqbal@student.local",
    roles: ["KETUA_KELAS"],
  },
  {
    nrp: "2426600038",
    name: "Wenda Rian Faizin",
    email: "wenda@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600039",
    name: "Darren Pramanta Narendra",
    email: "darren@student.local",
    roles: ["ADMIN", "MAHASISWA"],
  },
  {
    nrp: "2426600040",
    name: "Mochammad Raka Maulana",
    email: "raka@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600041",
    name: "Luthfiyanah Ulfah Tsabitah",
    email: "luthfiyanah@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600042",
    name: "Jessica Amanda Putri",
    email: "jessica@student.local",
    roles: ["BENDAHARA"],
  },
  {
    nrp: "2426600043",
    name: "Rully Bagus Ocktavian",
    email: "rully@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600044",
    name: "Addina Nafilatil Khusna",
    email: "addina@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600045",
    name: "Aylin Hilwana Zahira Tan",
    email: "aylin@student.local",
    roles: ["SEKRETARIS"],
  },
  {
    nrp: "2426600046",
    name: "Ahmad Riki Afiqoh Rasyad",
    email: "riki@student.local",
    roles: ["SEKRETARIS"],
  },
  {
    nrp: "2426600047",
    name: "Ardan Chaesani Al Fahrizi",
    email: "ardan@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600048",
    name: "Rizky Benediktus",
    email: "rizky@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600049",
    name: "Khadijah Ayu Khumaira",
    email: "khadijah@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600050",
    name: "Rasya Wafiuddin Muazzam",
    email: "rasya@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600051",
    name: "Fikri Chanif Rosyadi",
    email: "fikri@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600052",
    name: "Fawwaz Abdul Ghani",
    email: "fawwaz@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600053",
    name: "Mutiara Salsabila",
    email: "mutiara@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600054",
    name: "Azzam Bachtiar Ramadhan",
    email: "azzam@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600055",
    name: "Alif Wicaksono",
    email: "alif@student.local",
    roles: ["MAHASISWA"],
  },
  {
    nrp: "2426600056",
    name: "Wira Indarto",
    email: "wira@student.local",
    roles: ["MAHASISWA"],
  },
];

async function main() {
  const adminPass = process.env.ADMIN_PASSWORD?.trim();
  if (!adminPass || adminPass.length < 8) {
    throw new Error(
      "ADMIN_PASSWORD wajib diatur di .env / environment (minimal 8 karakter) sebelum menjalankan seed.",
    );
  }

  console.log("Seeding database...");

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

  // 3. Admin user (jangan menimpa password/role jika sudah ada, kecuali dibuat baru)
  const existingAdmin = await prisma.user.findUnique({
    where: { email: "admin@portal.local" },
  });
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash(adminPass, 12);
    const admin = await prisma.user.create({
      data: {
        email: "admin@portal.local",
        passwordHash: adminHash,
        name: "Administrator",
        nrp: null,
        nickname: "Admin",
        mustChangePassword: false,
      },
    });
    await prisma.userRole.create({
      data: { userId: admin.id, roleId: roleMap["ADMIN"] },
    });
    console.log("Akun admin dibuat: admin@portal.local");
  }

  // 4. Student accounts (create-only, jangan menimpa perubahan admin atau password user)
  const studentUsers: { id: string; nrp: string; name: string }[] = [];
  for (let idx = 0; idx < STUDENTS.length; idx++) {
    const s = STUDENTS[idx];
    let user = await prisma.user.findUnique({ where: { email: s.email } });
    if (!user) {
      const nrpTaken = await prisma.user.findUnique({ where: { nrp: s.nrp } });
      const safeNrp = nrpTaken
        ? `24116009${String(idx + 1).padStart(2, "0")}`
        : s.nrp;
      const isDarren = s.email === "darren@student.local";
      user = await prisma.user.create({
        data: {
          email: s.email,
          name: s.name,
          nrp: safeNrp,
          nickname: s.name.split(" ")[0],
          passwordHash: await bcrypt.hash(safeNrp, 12),
          mustChangePassword: true,
          studyProgram: "Teknologi Rekayasa Internet",
          faculty: "Vokasi",
          batch: "2026",
          advisor: LECTURERS.math,
          phone: isDarren ? "+62 812 3456 7890" : null,
          address: isDarren ? "Jl. Kampus No. 12, Surabaya" : null,
          hobby: isDarren ? "Membaca, Badminton" : null,
          organization: isDarren ? "Himpunan Mahasiswa Informatika" : null,
          languages: isDarren ? "Indonesia, Inggris" : null,
          social: isDarren ? "@darren.ap" : null,
        },
      });
      for (const roleName of s.roles) {
        await prisma.userRole.create({
          data: { userId: user.id, roleId: roleMap[roleName] },
        });
      }
    }
    studentUsers.push({ id: user.id, nrp: user.nrp ?? s.nrp, name: user.name });
  }

  // 5. ClassInfo
  await prisma.classInfo.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: "TRI B 2026",
      semester: "Semester 1",
      academicYear: "2026/2027",
      semesterStart: new Date("2026-11-16T00:00:00+07:00"),
      utsDate: new Date("2027-01-11T08:00:00+07:00"),
    },
  });

  // 6. KasSetting (selaras dengan UI: iuran 5000, saldo awal 50000, minggu ke-3 dari 8)
  await prisma.kasSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      weeklyFee: 5000,
      initialBalance: 50000,
      currentWeek: 3,
      totalWeeks: 8,
    },
  });

  // 7. Courses
  const coursesData = [
    {
      code: "MAT101",
      name: "Matematika",
      lecturer: LECTURERS.math,
      color: "blue",
      sks: 3,
    },
    {
      code: "SIS101",
      name: "Sistem Digital",
      lecturer: LECTURERS.digital,
      color: "blue",
      sks: 3,
    },
    {
      code: "KON101",
      name: "Konsep Teknologi",
      lecturer: LECTURERS.konsep,
      color: "blue",
      sks: 2,
    },
    {
      code: "AGM101",
      name: "Agama",
      lecturer: LECTURERS.agama,
      color: "peach",
      sks: 2,
    },
    {
      code: "PNC101",
      name: "Pancasila",
      lecturer: LECTURERS.pancasila,
      color: "peach",
      sks: 2,
    },
    {
      code: "PSD101",
      name: "Praktikum Sistem Digital",
      lecturer: LECTURERS.digital,
      color: "peach",
      sks: 2,
    },
    {
      code: "ALG101",
      name: "Praktikum Algoritma & Pemrograman",
      lecturer: LECTURERS.algorithm,
      color: "pink",
      sks: 3,
    },
    {
      code: "PSK101",
      name: "Praktikum Sistem Komunikasi",
      lecturer: LECTURERS.komunikasi,
      color: "pink",
      sks: 2,
    },
    {
      code: "WEB101",
      name: "Workshop Teknologi Web dan Aplikasi",
      lecturer: LECTURERS.web,
      color: "green",
      sks: 3,
    },
    {
      code: "ALP101",
      name: "Algoritma dan Pemrograman",
      lecturer: LECTURERS.algorithm,
      color: "green",
      sks: 3,
    },
    {
      code: "SKM101",
      name: "Sistem Komunikasi",
      lecturer: LECTURERS.komunikasi,
      color: "green",
      sks: 2,
    },
  ];
  const courseIds: Record<string, string> = {};
  for (const c of coursesData) {
    const course = await prisma.course.upsert({
      where: { code: c.code },
      update: {
        name: c.name,
        lecturer: c.lecturer,
        color: c.color,
        sks: c.sks,
      },
      create: c,
    });
    courseIds[c.code] = course.id;
  }

  // 8. Schedules (idempoten dengan id tetap)
  const schedules = [
    {
      id: "seed-sched-1",
      courseCode: "MAT101",
      title: "Matematika",
      dayOfWeek: 1,
      startTime: "08:00",
      endTime: "09:40",
      room: "D4 - B 205",
      lecturer: LECTURERS.math,
      mode: "Luring",
      color: "blue",
      type: "kuliah",
    },
    {
      id: "seed-sched-2",
      courseCode: "SIS101",
      title: "Sistem Digital",
      dayOfWeek: 1,
      startTime: "10:30",
      endTime: "12:10",
      room: "SAW - 10.08",
      lecturer: LECTURERS.digital,
      mode: "Luring",
      color: "blue",
      type: "kuliah",
    },
    {
      id: "seed-sched-3",
      courseCode: "KON101",
      title: "Konsep Teknologi",
      dayOfWeek: 1,
      startTime: "13:00",
      endTime: "15:00",
      room: "D4 - B 205",
      lecturer: LECTURERS.konsep,
      mode: "Luring",
      color: "blue",
      type: "kuliah",
    },
    {
      id: "seed-sched-4",
      courseCode: "AGM101",
      title: "Agama",
      dayOfWeek: 2,
      startTime: "08:00",
      endTime: "09:40",
      room: "SAW - 05.01",
      lecturer: LECTURERS.agama,
      mode: "Luring",
      color: "peach",
      type: "kuliah",
    },
    {
      id: "seed-sched-5",
      courseCode: "PNC101",
      title: "Pancasila",
      dayOfWeek: 2,
      startTime: "11:20",
      endTime: "13:50",
      room: "SC - 02",
      lecturer: LECTURERS.pancasila,
      mode: "Luring",
      color: "peach",
      type: "kuliah",
    },
    {
      id: "seed-sched-6",
      courseCode: "PSD101",
      title: "Praktikum Sistem Digital",
      dayOfWeek: 2,
      startTime: "13:50",
      endTime: "15:30",
      room: "JJ - 303",
      lecturer: LECTURERS.digital,
      mode: "Luring",
      color: "peach",
      type: "praktikum",
    },
    {
      id: "seed-sched-7",
      courseCode: "ALG101",
      title: "Praktikum Algoritma & Pemrograman",
      dayOfWeek: 3,
      startTime: "13:00",
      endTime: "14:40",
      room: "SAW 04.06",
      lecturer: LECTURERS.algorithm,
      mode: "Luring",
      color: "pink",
      type: "praktikum",
    },
    {
      id: "seed-sched-8",
      courseCode: "PSK101",
      title: "Praktikum Sistem Komunikasi",
      dayOfWeek: 3,
      startTime: "14:40",
      endTime: "16:20",
      room: "SAW 03.08",
      lecturer: LECTURERS.komunikasi,
      mode: "Luring",
      color: "pink",
      type: "praktikum",
    },
    {
      id: "seed-sched-9",
      courseCode: "WEB101",
      title: "Workshop Teknologi Web dan Aplikasi",
      dayOfWeek: 4,
      startTime: "08:50",
      endTime: "11:20",
      room: "SAW - 04.06",
      lecturer: LECTURERS.web,
      mode: "Luring",
      color: "green",
      type: "praktikum",
    },
    {
      id: "seed-sched-10",
      courseCode: "ALP101",
      title: "Algoritma dan Pemrograman",
      dayOfWeek: 4,
      startTime: "13:50",
      endTime: "15:30",
      room: "A - 303",
      lecturer: LECTURERS.algorithm,
      mode: "Luring",
      color: "green",
      type: "kuliah",
    },
    {
      id: "seed-sched-11",
      courseCode: "SKM101",
      title: "Sistem Komunikasi",
      dayOfWeek: 4,
      startTime: "15:30",
      endTime: "17:10",
      room: "SAW - 06.06",
      lecturer: LECTURERS.komunikasi,
      mode: "Luring",
      color: "green",
      type: "kuliah",
    },
  ];
  for (const s of schedules) {
    const { courseCode, ...rest } = s;
    await prisma.schedule.upsert({
      where: { id: s.id },
      update: {},
      create: { ...rest, courseId: courseIds[courseCode] },
    });
  }

  // 9. Tasks (zona waktu +07:00 eksplisit, idempoten)
  const tasks = [
    {
      id: "seed-task-1",
      courseCode: "MAT101",
      title: "Latihan 1 - 5 Modul Determinan dan Matriks",
      description:
        "Kerjakan latihan 1 sampai 5 pada modul Determinan dan Matriks. Jawaban ditulis tangan, dipindai, lalu diunggah dalam satu berkas PDF.",
      dosen: LECTURERS.math,
      openedAt: new Date("2026-11-28T08:00:00+07:00"),
      dueAt: new Date("2026-12-05T23:59:00+07:00"),
      fileName: "Latihan_1-5_Determinan.pdf",
      status: "open",
    },
    {
      id: "seed-task-2",
      courseCode: "ALG101",
      title: "Laporan Praktikum Algoritma dan Pemrograman",
      description:
        "Susun laporan praktikum modul percabangan dan perulangan lengkap dengan flowchart serta hasil eksekusi program.",
      dosen: LECTURERS.algorithm,
      openedAt: new Date("2026-11-27T08:00:00+07:00"),
      dueAt: new Date("2026-12-06T23:59:00+07:00"),
      fileName: "Panduan_Laporan_Praktikum.pdf",
      status: "open",
    },
    {
      id: "seed-task-3",
      courseCode: "WEB101",
      title: "Rancangan Halaman Web Sederhana",
      description:
        "Buat rancangan wireframe dan implementasi HTML/CSS semantik untuk halaman profil pribadi.",
      dosen: LECTURERS.web,
      openedAt: new Date("2026-11-29T08:00:00+07:00"),
      dueAt: new Date("2026-12-07T23:59:00+07:00"),
      fileName: "Brief_Rancangan_Halaman_Web.pdf",
      status: "open",
    },
    {
      id: "seed-task-4",
      courseCode: "MAT101",
      title: "Latihan Soal Matriks Invers",
      description:
        "Selesaikan soal invers matriks 3x3 menggunakan metode adjoin dan eliminasi Gauss-Jordan.",
      dosen: LECTURERS.math,
      openedAt: new Date("2026-11-22T08:00:00+07:00"),
      dueAt: new Date("2026-12-03T23:59:00+07:00"),
      fileName: "Latihan_Matriks_Invers.pdf",
      status: "open",
    },
    {
      id: "seed-task-5",
      courseCode: "ALG101",
      title: "Latihan Dasar Pemrograman",
      description:
        "Implementasikan 5 fungsi dasar manipulasi array dan string.",
      dosen: LECTURERS.algorithm,
      openedAt: new Date("2026-11-18T08:00:00+07:00"),
      dueAt: new Date("2026-11-30T23:59:00+07:00"),
      fileName: "Soal_Dasar_Pemrograman.pdf",
      status: "open",
    },
    {
      id: "seed-task-6",
      courseCode: "WEB101",
      title: "Tugas Pengenalan HTML dan CSS",
      description:
        "Buat halaman kartu biodata responsif menggunakan Flexbox dan Grid.",
      dosen: LECTURERS.web,
      openedAt: new Date("2026-11-17T08:00:00+07:00"),
      dueAt: new Date("2026-12-01T23:59:00+07:00"),
      fileName: "Instruksi_HTML_CSS.pdf",
      status: "open",
    },
    {
      id: "seed-task-7",
      courseCode: "MAT101",
      title: "Latihan 6 - 10 Modul Vektor",
      description: "Kerjakan latihan 6 sampai 10 pada modul ruang vektor.",
      dosen: LECTURERS.math,
      openedAt: new Date("2026-12-01T08:00:00+07:00"),
      dueAt: new Date("2026-12-12T23:59:00+07:00"),
      fileName: "Latihan_6-10_Vektor.pdf",
      status: "open",
    },
  ];
  for (const t of tasks) {
    const { courseCode, ...rest } = t;
    await prisma.task.upsert({
      where: { id: t.id },
      update: {},
      create: { ...rest, courseId: courseIds[courseCode] },
    });
  }

  // Tandai beberapa tugas awal sebagai sudah dikumpulkan untuk akun uji
  const completedTaskIds = ["seed-task-4", "seed-task-5", "seed-task-6"];
  for (const su of studentUsers.slice(0, 6)) {
    for (const tid of completedTaskIds) {
      await prisma.taskStatus.upsert({
        where: { taskId_userId: { taskId: tid, userId: su.id } },
        update: {},
        create: {
          taskId: tid,
          userId: su.id,
          status: "done",
          submittedAt: new Date("2026-11-29T19:30:00+07:00"),
          fileName: "Jawaban_Tugas.pdf",
        },
      });
    }
  }

  // 10. MaterialFolders & Materials (idempoten)
  const folders = [
    {
      id: "seed-folder-1",
      courseCode: "MAT101",
      title: "Matematika - Pertemuan 1 (Matriks)",
      dosen: LECTURERS.math,
    },
    {
      id: "seed-folder-2",
      courseCode: "MAT101",
      title: "Matematika - Pertemuan 2 (Determinan)",
      dosen: LECTURERS.math,
    },
    {
      id: "seed-folder-3",
      courseCode: "ALG101",
      title: "Praktikum Algoritma - Modul 1-3",
      dosen: LECTURERS.algorithm,
    },
    {
      id: "seed-folder-4",
      courseCode: "WEB101",
      title: "Workshop Web - HTML & CSS Dasar",
      dosen: LECTURERS.web,
    },
    {
      id: "seed-folder-5",
      courseCode: "SIS101",
      title: "Sistem Digital - Gerbang Logika",
      dosen: LECTURERS.digital,
    },
  ];
  for (const f of folders) {
    await prisma.materialFolder.upsert({
      where: { id: f.id },
      update: {},
      create: {
        id: f.id,
        courseId: courseIds[f.courseCode],
        title: f.title,
        dosen: f.dosen,
        semester: "Semester 1",
      },
    });
  }

  const materials = [
    {
      id: "seed-mat-1",
      folderId: "seed-folder-1",
      courseCode: "MAT101",
      title: "Slide Pertemuan 1 - Pengenalan Matriks",
      fileName: "Slide_Pertemuan_1.pdf",
      fileKind: "pdf",
      fileSize: "2.4 MB",
      category: "Slide",
    },
    {
      id: "seed-mat-2",
      folderId: "seed-folder-1",
      courseCode: "MAT101",
      title: "Tabel Operasi Matriks",
      fileName: "Tabel_Matriks.xlsx",
      fileKind: "doc",
      fileSize: "310 KB",
      category: "Referensi",
    },
    {
      id: "seed-mat-3",
      folderId: "seed-folder-2",
      courseCode: "MAT101",
      title: "Modul Determinan dan Matriks",
      fileName: "Modul_Determinan_dan_Matriks.pdf",
      fileKind: "pdf",
      fileSize: "1.8 MB",
      category: "Modul",
    },
    {
      id: "seed-mat-4",
      folderId: "seed-folder-2",
      courseCode: "MAT101",
      title: "Contoh Soal Determinan",
      fileName: "Contoh_Soal_Determinan.pdf",
      fileKind: "pdf",
      fileSize: "820 KB",
      category: "Latihan",
    },
    {
      id: "seed-mat-5",
      folderId: "seed-folder-2",
      courseCode: "MAT101",
      title: "Foto Papan Tulis Pembahasan",
      fileName: "Foto_Papan_Tulis.jpg",
      fileKind: "img",
      fileSize: "1.2 MB",
      category: "Catatan",
    },
    {
      id: "seed-mat-6",
      folderId: "seed-folder-3",
      courseCode: "ALG101",
      title: "Panduan Praktikum Minggu 1-3",
      fileName: "Panduan_Praktikum_Algoritma.pdf",
      fileKind: "pdf",
      fileSize: "3.1 MB",
      category: "Panduan",
    },
    {
      id: "seed-mat-7",
      folderId: "seed-folder-3",
      courseCode: "ALG101",
      title: "Kode Latihan Percabangan & Loop",
      fileName: "Arsip_Latihan_Algoritma.zip",
      fileKind: "zip",
      fileSize: "620 KB",
      category: "Source Code",
    },
    {
      id: "seed-mat-8",
      folderId: "seed-folder-4",
      courseCode: "WEB101",
      title: "Slide HTML & CSS Semantik",
      fileName: "Slide_HTML_CSS.pdf",
      fileKind: "pdf",
      fileSize: "2.1 MB",
      category: "Slide",
    },
    {
      id: "seed-mat-9",
      folderId: "seed-folder-5",
      courseCode: "SIS101",
      title: "Rangkuman Gerbang Logika & Aljabar Boolean",
      fileName: "Rangkuman_Sistem_Digital.docx",
      fileKind: "doc",
      fileSize: "480 KB",
      category: "Rangkuman",
    },
  ];
  for (const m of materials) {
    const { courseCode, ...rest } = m;
    await prisma.material.upsert({
      where: { id: m.id },
      update: {},
      create: { ...rest, courseId: courseIds[courseCode] },
    });
  }

  // 11. Announcements (idempoten)
  const announcements = [
    {
      id: "seed-ann-1",
      title: "Perubahan ruang Praktikum Sistem Digital",
      body: "Praktikum Sistem Digital minggu depan dipindah ke ruang JJ - 303 karena ruang lama dipakai ujian susulan. Mohon bawa modul praktikum dan jas lab masing-masing.",
      category: "Akademik",
      priority: "high",
      isPinned: true,
      whenText: "Selasa, 8 Desember 2026 · 13.50 - 15.30",
      place: "JJ - 303",
      publishedAt: new Date("2026-12-01T07:15:00+07:00"),
    },
    {
      id: "seed-ann-2",
      title: "Technical Meeting LKMM-Pra TD",
      body: "Seluruh peserta wajib hadir tepat waktu dan mengenakan almamater. Teknis kegiatan, pembagian kelompok, dan perlengkapan yang harus dibawa akan dijelaskan pada pertemuan ini.",
      category: "Kegiatan",
      priority: "high",
      isPinned: true,
      whenText: "Jum’at, 4 Desember 2026 · 19.30 - 20.30",
      place: "PAS Lantai 6",
      publishedAt: new Date("2026-11-30T15:20:00+07:00"),
    },
    {
      id: "seed-ann-3",
      title: "Iuran kas minggu ke-3",
      body: "Iuran kas minggu ini sebesar Rp 5.000 per orang. Pembayaran bisa langsung ke bendahara kelas atau transfer, lalu konfirmasi di halaman Kas.",
      category: "Kas",
      priority: "normal",
      isPinned: false,
      whenText: "Batas pembayaran: Jum’at, 4 Desember 2026",
      publishedAt: new Date("2026-11-30T09:00:00+07:00"),
    },
    {
      id: "seed-ann-4",
      title: "Rapat koordinasi pengurus kelas",
      body: "Rapat membahas jadwal praktikum pengganti, persiapan UAS/UTS, serta laporan kas bulanan.",
      category: "Umum",
      priority: "normal",
      isPinned: false,
      whenText: "Sabtu, 5 Desember 2026 · 10.00 - 12.00",
      place: "Ruang Diskusi Gedung D4",
      publishedAt: new Date("2026-11-28T10:00:00+07:00"),
    },
  ];
  for (const a of announcements) {
    await prisma.announcement.upsert({
      where: { id: a.id },
      update: {},
      create: a,
    });
  }

  // 12. Agendas (idempoten)
  const agendas = [
    {
      id: "seed-agenda-1",
      title: "Kelas Pengganti Agama",
      description: "Perkuliahan daring via Zoom ETHOL.",
      startAt: new Date("2026-12-03T19:30:00+07:00"),
      endAt: new Date("2026-12-03T20:30:00+07:00"),
      location: "Zoom ETHOL",
      type: "kuliah",
    },
    {
      id: "seed-agenda-2",
      title: "Technical Meeting LKMM-Pra TD",
      description: "Wajib mengenakan almamater.",
      startAt: new Date("2026-12-04T19:30:00+07:00"),
      endAt: new Date("2026-12-04T20:30:00+07:00"),
      location: "PAS Lantai 6",
      type: "kegiatan",
    },
  ];
  for (const ag of agendas) {
    await prisma.agenda.upsert({
      where: { id: ag.id },
      update: {},
      create: ag,
    });
  }

  // 13. KasExpenses (6 item, idempoten)
  const expenses = [
    {
      id: "seed-exp-1",
      date: new Date("2026-11-18T10:00:00+07:00"),
      note: "Spidol & penghapus papan tulis",
      category: "Perlengkapan",
      amount: 35000,
      tone: "blue",
    },
    {
      id: "seed-exp-2",
      date: new Date("2026-11-20T13:00:00+07:00"),
      note: "Fotokopi modul Matematika",
      category: "Akademik",
      amount: 48000,
      tone: "peach",
    },
    {
      id: "seed-exp-3",
      date: new Date("2026-11-22T09:00:00+07:00"),
      note: "Isi ulang galon air kelas",
      category: "Kebutuhan",
      amount: 20000,
      tone: "green",
    },
    {
      id: "seed-exp-4",
      date: new Date("2026-11-25T16:00:00+07:00"),
      note: "Konsumsi rapat angkatan",
      category: "Kegiatan",
      amount: 75000,
      tone: "pink",
    },
    {
      id: "seed-exp-5",
      date: new Date("2026-11-27T11:00:00+07:00"),
      note: "Cetak spanduk kegiatan",
      category: "Kegiatan",
      amount: 30000,
      tone: "pink",
    },
    {
      id: "seed-exp-6",
      date: new Date("2026-11-29T14:00:00+07:00"),
      note: "Kartu ucapan & bingkisan dosen",
      category: "Kebutuhan",
      amount: 40000,
      tone: "green",
    },
  ];
  for (const ex of expenses) {
    await prisma.kasExpense.upsert({
      where: { id: ex.id },
      update: {},
      create: ex,
    });
  }

  // 14. KasPayments deterministik untuk minggu 1-3 (upsert agar idempoten)
  for (let i = 0; i < studentUsers.length; i++) {
    const u = studentUsers[i];
    for (let w = 1; w <= 3; w++) {
      const idx0 = w - 1;
      if (i === 13 && idx0 < 2) continue;
      if (i === 6 && idx0 === 0) continue;
      const shouldPay = (i * 7 + idx0 * 5 + 3) % 9 !== 0;
      if (shouldPay) {
        await prisma.kasPayment.upsert({
          where: { userId_week: { userId: u.id, week: w } },
          update: {},
          create: { userId: u.id, week: w, amount: 5000 },
        });
      }
    }
  }

  // 15. Notifications awal per user (idempoten via fixed id per user)
  for (const u of studentUsers) {
    const baseNotifs = [
      {
        id: `seed-notif-1-${u.id}`,
        title: "Perubahan ruang Praktikum Sistem Digital",
        body: "Praktikum minggu depan dipindah ke ruang JJ - 303. Mohon bawa modul praktikum dan jas lab.",
        type: "pengumuman",
        link: "/pengumuman",
        isRead: false,
        isImportant: true,
        createdAt: new Date("2026-12-01T07:15:00+07:00"),
      },
      {
        id: `seed-notif-2-${u.id}`,
        title: "Tugas baru: Latihan 6 - 10 Modul Vektor",
        body: "Dosen Matematika menambahkan tugas baru. Batas pengumpulan Sabtu, 12 Desember 2026.",
        type: "tugas",
        link: "/tugas/seed-task-7",
        isRead: false,
        isImportant: false,
        createdAt: new Date("2026-12-01T06:40:00+07:00"),
      },
      {
        id: `seed-notif-3-${u.id}`,
        title: "Iuran kas minggu ke-3 berjalan",
        body: "Iuran kas minggu ke-3 sebesar Rp 5.000. Cek rekap terbaru di halaman Kas.",
        type: "kas",
        link: "/kas",
        isRead: false,
        isImportant: false,
        createdAt: new Date("2026-11-30T19:00:00+07:00"),
      },
      {
        id: `seed-notif-4-${u.id}`,
        title: "Selamat datang di Portal Akademik",
        body: "Atur tema, ukuran teks, dan ganti password awalmu lewat halaman Pengaturan.",
        type: "sistem",
        link: "/pengaturan",
        isRead: true,
        isImportant: false,
        createdAt: new Date("2026-11-25T08:00:00+07:00"),
      },
    ];
    for (const n of baseNotifs) {
      await prisma.notification.upsert({
        where: { id: n.id },
        update: {},
        create: { ...n, userId: u.id },
      });
    }
  }

  // 16. Picket sample (deterministik)
  for (let i = 0; i < 5; i++) {
    const u = studentUsers[i % studentUsers.length];
    const d = new Date(`2026-12-0${i + 1}T07:00:00+07:00`);
    await prisma.picketDuty.upsert({
      where: { id: `seed-picket-${i + 1}` },
      update: {},
      create: {
        id: `seed-picket-${i + 1}`,
        userId: u.id,
        date: d,
        shift: i % 2 === 0 ? "pagi" : "siang",
        area: "kelas",
        status: "scheduled",
      },
    });
  }

  console.log("Seed selesai (idempoten).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
