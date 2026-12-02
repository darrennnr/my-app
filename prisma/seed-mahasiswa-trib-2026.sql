-- =====================================================================
-- Import Data Mahasiswa
-- Kelas      : STr. Teknologi Rekayasa Internet B
-- Departemen : Teknik Elektro
-- Target DB  : SQLite (aplikasi Portal Akademik)
-- Dibuat     : 2026-12-02
--
-- CARA PAKAI DI LEQOS
--   1. Buka file database: prisma/dev.db
--   2. Buka tab Query / SQL Editor
--   3. Tempel seluruh isi file ini, lalu Run
--
-- KETERANGAN
--   - Password awal setiap akun = NRP masing-masing.
--   - mustChangePassword = 1, jadi pengguna wajib ganti password
--     saat login pertama (jika fitur ini aktif di aplikasi).
--   - Email dibuat otomatis: <NRP>@portal.local
--     Silakan ganti lewat aplikasi jika email kampus sudah tersedia.
--   - Login bisa memakai NRP atau email.
--   - INSERT memakai ON CONFLICT DO NOTHING, jadi aman dijalankan
--     ulang tanpa menimpa data/password yang sudah ada.
-- =====================================================================

PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

-- 1. Data akun mahasiswa
INSERT INTO "User" (
  "id", "email", "passwordHash", "name", "nrp", "nickname",
  "studyProgram", "faculty", "isActive", "mustChangePassword",
  "tokenVersion", "createdAt", "updatedAt"
) VALUES
  ('mhs_2426600031', '2426600031@portal.local', '$2b$12$5Bwz5HgEOXifpvCj7kNmre1nfIdQxveg8.POEsaTOQoA3xgMLiRZK', 'Fauzan Supriyadi', '2426600031', 'Fauzan', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600032', '2426600032@portal.local', '$2b$12$oSTLsG91/pOslx.0GWkmhecTsnfA1vOBSOLEpKu2PgAUshGniDfPm', 'Elang Triwicaksana', '2426600032', 'Elang', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600033', '2426600033@portal.local', '$2b$12$KlbZB3JedATMVH/yIIt3iuuiyTIkfRTadgQaZenFEpEq2vLzeNcmW', 'Danang Naufal Destian', '2426600033', 'Danang', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600034', '2426600034@portal.local', '$2b$12$ixDiyG5BkAPqFDoCjnYNLeZfQ9kYzIrmOTUdhhvl5saCKVInCH2Q2', 'Christiano Marthinus Bagaskara', '2426600034', 'Christiano', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600035', '2426600035@portal.local', '$2b$12$nce/GS1.CgbT0UHf5QaOXetwuPqBBoUw31/lBg5.ElRKNddWYbiZK', 'Fadhil Surya Permadi', '2426600035', 'Fadhil', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600036', '2426600036@portal.local', '$2b$12$6gD4qM.4iaxlbr2km45hI.F64l4CYI9JoiJTQPsZypSwPy4v20ISq', 'Nezha Putri Syahbila', '2426600036', 'Nezha', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600037', '2426600037@portal.local', '$2b$12$efCx5jDSPiwK9P7qJtfrLusUzYtI1Cya0UO4qI9UG1KsyeTVTCxKG', 'Iqbal Maulana', '2426600037', 'Iqbal', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600038', '2426600038@portal.local', '$2b$12$I4QnV4A.NHRb16pIGtcP.OUvGufE0Bm8VM/k01LHRsDK7avi0xh5a', 'Wenda Rian Faizin', '2426600038', 'Wenda', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600039', '2426600039@portal.local', '$2b$12$b3C6XWEEaZW4wWgnm5zLMeljwRnq1LjPz1520kYGMwSz0C9ycRr8S', 'Darren Pramanta Narendra', '2426600039', 'Darren', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600040', '2426600040@portal.local', '$2b$12$Z5icrtcaqqheCZwzVPfDFO78Ykh6zNTdkYp/ajsS9mDvhX5r1BqdK', 'Mochammad Raka Maulana', '2426600040', 'Mochammad', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600041', '2426600041@portal.local', '$2b$12$mZYkHDzdqyLpsCVDfu5D3udMc.G5dgERTmujhtYAyfcCmrcGStkYO', 'Luthfiyanah Ulfah Tsabitah', '2426600041', 'Luthfiyanah', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600042', '2426600042@portal.local', '$2b$12$UhtCIJwpvywUFCxcuVysNuhk5/ROKamuSsrxiYvzRQt9I/RsWMFuO', 'Jessica Amanda Putri', '2426600042', 'Jessica', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600043', '2426600043@portal.local', '$2b$12$H0NjS5EDlNewtA/jye8s/uEJWZJWCb8HtXqXOHpEZgrpIR488TEyq', 'Rully Bagus Ocktavian', '2426600043', 'Rully', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600044', '2426600044@portal.local', '$2b$12$1gHy7mF.ubjyTsPRriQhRuQmD353oV92Bv8rCMpMgpRoUm2wSVUF6', 'Addina Nafilatil Khusna', '2426600044', 'Addina', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600045', '2426600045@portal.local', '$2b$12$uLvJOqtfFthCZkSDWIaiae3a8TK5cA.b3YhvqHLlfEp7xZnlm75UO', 'Aylin Hilwana Zahira Tan', '2426600045', 'Aylin', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600046', '2426600046@portal.local', '$2b$12$0qMBqbgg7hmjcysA9n.y4eWLk7KEzMaW29X9Yaf7qt.Ex5pmSh2Qm', 'Ahmad Riki Afiqoh Rasyad', '2426600046', 'Ahmad', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600047', '2426600047@portal.local', '$2b$12$HP0jC5NwX27/KJXb6uCZuuSsvdAPpk7j.tF7MEf3uvV79YdhonZgW', 'Ardan Chaesani Al Fahrizi', '2426600047', 'Ardan', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600048', '2426600048@portal.local', '$2b$12$cK/8vxOdfX2rMPjh2//eQ.kROO8bAAnNu/PW.LYnAtQRHjRZHRik6', 'Rizky Benediktus', '2426600048', 'Rizky', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600049', '2426600049@portal.local', '$2b$12$v92gn3Ld3Uw01FbdnvgP8eLZsO6itUOkO1JSIXi.o6MRuFETflMh.', 'Khadijah Ayu Khumaira', '2426600049', 'Khadijah', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600050', '2426600050@portal.local', '$2b$12$A6kb8RTAPVb.sIxzhObVEu//aSAEOK1CPSMVNtNhfEHH2cxQTIpdm', 'Rasya Wafiuddin Muazzam', '2426600050', 'Rasya', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600051', '2426600051@portal.local', '$2b$12$UO/xB5OhyZ4/z.WxmNGbTuWnH3E1gM5k.Vx5fMaMp6zGuTi11VZXK', 'Fikri Chanif Rosyadi', '2426600051', 'Fikri', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600052', '2426600052@portal.local', '$2b$12$CM2RdbXJ3VMKPyYnGj2Ple7IXNJL6dtpr4KFIds12yZEF3fRjlRz6', 'Fawwaz Abdul Ghani', '2426600052', 'Fawwaz', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600053', '2426600053@portal.local', '$2b$12$7z04eUa4sdx94KgkwVxWueNdzMoUrCZRckP7EJr3aDrv9hOOCuHn6', 'Mutiara Salsabila', '2426600053', 'Mutiara', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600054', '2426600054@portal.local', '$2b$12$ZIvU3nI20RB8XaIkPwyn7.L16Z8J73Ma86Gb4E3Qa7kuuyBMNOKlG', 'Azzam Bachtiar Ramadhan', '2426600054', 'Azzam', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600055', '2426600055@portal.local', '$2b$12$au1/oQQFqCAkTWPMcCXJeO43K2raFIsBdf7ud5HlpV8eh9Rm.rnXW', 'Alif Wicaksono', '2426600055', 'Alif', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now')),
  ('mhs_2426600056', '2426600056@portal.local', '$2b$12$FJEsQ89YyGibXSIUAW.Ioe/XSd0wFy1xpbk16ACFAlJNt/i/IVNFy', 'Wira Indarto', '2426600056', 'Wira', 'STr. Teknologi Rekayasa Internet', 'Teknik Elektro', 1, 1, 0, strftime('%Y-%m-%dT%H:%M:%f+00:00','now'), strftime('%Y-%m-%dT%H:%M:%f+00:00','now'))
ON CONFLICT("nrp") DO NOTHING;

-- 2. Role pengguna
-- Role MAHASISWA (20 mahasiswa)
INSERT OR IGNORE INTO "UserRole" ("userId", "roleId")
SELECT u."id", r."id"
FROM "User" u
CROSS JOIN "Role" r
WHERE u."nrp" IN ('2426600031', '2426600032', '2426600033', '2426600034', '2426600035', '2426600038', '2426600040', '2426600041', '2426600043', '2426600044', '2426600047', '2426600048', '2426600049', '2426600050', '2426600051', '2426600052', '2426600053', '2426600054', '2426600055', '2426600056') AND r."name" = 'MAHASISWA';

-- Role BENDAHARA (2 mahasiswa)
INSERT OR IGNORE INTO "UserRole" ("userId", "roleId")
SELECT u."id", r."id"
FROM "User" u
CROSS JOIN "Role" r
WHERE u."nrp" IN ('2426600036', '2426600042') AND r."name" = 'BENDAHARA';

-- Role KETUA_KELAS (1 mahasiswa)
INSERT OR IGNORE INTO "UserRole" ("userId", "roleId")
SELECT u."id", r."id"
FROM "User" u
CROSS JOIN "Role" r
WHERE u."nrp" IN ('2426600037') AND r."name" = 'KETUA_KELAS';

-- Role ADMIN (1 mahasiswa)
INSERT OR IGNORE INTO "UserRole" ("userId", "roleId")
SELECT u."id", r."id"
FROM "User" u
CROSS JOIN "Role" r
WHERE u."nrp" IN ('2426600039') AND r."name" = 'ADMIN';

-- Role SEKRETARIS (2 mahasiswa)
INSERT OR IGNORE INTO "UserRole" ("userId", "roleId")
SELECT u."id", r."id"
FROM "User" u
CROSS JOIN "Role" r
WHERE u."nrp" IN ('2426600045', '2426600046') AND r."name" = 'SEKRETARIS';

COMMIT;

-- =====================================================================
-- VERIFIKASI (opsional, jalankan terpisah setelah COMMIT)
-- =====================================================================
-- SELECT u."nrp", u."name", u."email", GROUP_CONCAT(r."name", ', ') AS roles
-- FROM "User" u
-- LEFT JOIN "UserRole" ur ON ur."userId" = u."id"
-- LEFT JOIN "Role" r ON r."id" = ur."roleId"
-- WHERE u."nrp" BETWEEN '2426600031' AND '2426600056'
-- GROUP BY u."id"
-- ORDER BY u."nrp";
