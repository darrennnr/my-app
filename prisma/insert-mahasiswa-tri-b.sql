-- ============================================================
-- Insert mahasiswa STr. Teknologi Rekayasa Internet B
-- Departemen Teknik Elektro (NRP 2426600031 - 2426600056)
-- Dibuat: 2026-12-02T13:40:17.000+00:00
-- Password default semua akun: Mahasiswa123
-- (mustChangePassword = 1, jadi wajib ganti password saat login)
-- Idempotent: aman dijalankan berulang (INSERT OR IGNORE).
-- ============================================================

BEGIN;

-- 1) Data mahasiswa
-- 2426600031 - Fauzan Supriyadi
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ra2zb8zj4e6lzf2bur', '2426600031@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Fauzan Supriyadi', '2426600031', 'Fauzan', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600032 - Elang Triwicaksana
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rappqsqidmelxyybl4', '2426600032@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Elang Triwicaksana', '2426600032', 'Elang', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600033 - Danang Naufal Destian
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ranyl8ajzexsohonsn', '2426600033@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Danang Naufal Destian', '2426600033', 'Danang', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600034 - Christiano Marthinus Bagaskara
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1raf6b36f2jr5obzv9a', '2426600034@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Christiano Marthinus Bagaskara', '2426600034', 'Christiano', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600035 - Fadhil Surya Permadi
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rab6dwk2lwpfokvu68', '2426600035@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Fadhil Surya Permadi', '2426600035', 'Fadhil', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600036 - Nezha Putri Syahbila (Bendahara)
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ra11ch99zahjxhwdi9', '2426600036@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Nezha Putri Syahbila', '2426600036', 'Nezha', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600037 - Iqbal Maulana (Ketua Kelas)
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1raeezijip3qyeadl48', '2426600037@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Iqbal Maulana', '2426600037', 'Iqbal', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600038 - Wenda Rian Faizin
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rao1j4gefvuus2la4s', '2426600038@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Wenda Rian Faizin', '2426600038', 'Wenda', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600039 - Darren Pramanta Narendra (Admin)
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rakavxpb0jhp37brtp', '2426600039@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Darren Pramanta Narendra', '2426600039', 'Darren', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600040 - Mochammad Raka Maulana
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ra7yhitq5llvegqbbs', '2426600040@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Mochammad Raka Maulana', '2426600040', 'Mochammad', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600041 - Luthfiyanah Ulfah Tsabitah
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rajv4bgg9gckt5l01r', '2426600041@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Luthfiyanah Ulfah Tsabitah', '2426600041', 'Luthfiyanah', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600042 - Jessica Amanda Putri (Bendahara)
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1raipwm7le357nann3t', '2426600042@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Jessica Amanda Putri', '2426600042', 'Jessica', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600043 - Rully Bagus Ocktavian
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rahu9ya93icn9zrkqy', '2426600043@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Rully Bagus Ocktavian', '2426600043', 'Rully', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600044 - Addina Nafilatil Khusna
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ratngyrn8mtxb44t11', '2426600044@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Addina Nafilatil Khusna', '2426600044', 'Addina', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600045 - Aylin Hilwana Zahira Tan (Sekretaris)
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rajtsm5lzg2glsuvgc', '2426600045@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Aylin Hilwana Zahira Tan', '2426600045', 'Aylin', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600046 - Ahmad Riki Afiqoh Rasyad (Sekretaris)
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rac12hg6ep1fkted1o', '2426600046@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Ahmad Riki Afiqoh Rasyad', '2426600046', 'Ahmad', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600047 - Ardan Chaesani Al Fahrizi
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ram9vmf4ndnim5805a', '2426600047@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Ardan Chaesani Al Fahrizi', '2426600047', 'Ardan', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600048 - Rizky Benediktus
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1raf4jd75boez47ag55', '2426600048@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Rizky Benediktus', '2426600048', 'Rizky', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600049 - Khadijah Ayu Khumaira
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1raj9h92r2w8ubcrtl6', '2426600049@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Khadijah Ayu Khumaira', '2426600049', 'Khadijah', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600050 - Rasya Wafiuddin Muazzam
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1racypkhudjdtc36z2b', '2426600050@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Rasya Wafiuddin Muazzam', '2426600050', 'Rasya', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600051 - Fikri Chanif Rosyadi
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ra2dqcuepy0huvk8vx', '2426600051@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Fikri Chanif Rosyadi', '2426600051', 'Fikri', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600052 - Fawwaz Abdul Ghani
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ralg2vlx8na2r71ui8', '2426600052@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Fawwaz Abdul Ghani', '2426600052', 'Fawwaz', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600053 - Mutiara Salsabila
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rabisaxt97baa6y5b1', '2426600053@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Mutiara Salsabila', '2426600053', 'Mutiara', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600054 - Azzam Bachtiar Ramadhan
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1rabi3brrdcu7nzbi4e', '2426600054@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Azzam Bachtiar Ramadhan', '2426600054', 'Azzam', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600055 - Alif Wicaksono
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1raofa06urfoefp3uqt', '2426600055@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Alif Wicaksono', '2426600055', 'Alif', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2426600056 - Wira Indarto
INSERT OR IGNORE INTO "User" (id, email, passwordHash, name, nrp, nickname, studyProgram, faculty, batch, isActive, mustChangePassword, tokenVersion, createdAt, updatedAt) VALUES ('cmx66b1ra3fuzkzgnpzny3vyk', '2426600056@mahasiswa.local', '$2b$12$AyPJODETxu9456FKU0YZg.pCKSdIqK8/fqSO4lWOllUzzaxpfB31i', 'Wira Indarto', '2426600056', 'Wira', 'S.Tr. Teknologi Rekayasa Internet', 'Departemen Teknik Elektro', '2024', 1, 1, 0, '2026-12-02T13:40:17.000+00:00', '2026-12-02T13:40:17.000+00:00');

-- 2) Role mahasiswa (semua dapat role MAHASISWA)
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600031';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600032';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600033';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600034';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600035';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600036';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600037';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600038';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600039';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600040';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600041';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600042';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600043';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600044';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600045';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600046';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600047';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600048';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600049';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600050';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600051';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600052';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600053';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600054';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600055';
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600056';

-- 3) Role jabatan pengurus kelas
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'BENDAHARA') FROM "User" WHERE nrp = '2426600036'; -- 2426600036 Nezha Putri Syahbila = Bendahara
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'KETUA_KELAS') FROM "User" WHERE nrp = '2426600037'; -- 2426600037 Iqbal Maulana = Ketua Kelas
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'MAHASISWA') FROM "User" WHERE nrp = '2426600039'; -- 2426600039 Darren Pramanta Narendra = Admin -- (Admin kelas, bukan ADMIN sistem)
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'BENDAHARA') FROM "User" WHERE nrp = '2426600042'; -- 2426600042 Jessica Amanda Putri = Bendahara
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'SEKRETARIS') FROM "User" WHERE nrp = '2426600045'; -- 2426600045 Aylin Hilwana Zahira Tan = Sekretaris
INSERT OR IGNORE INTO "UserRole" (userId, roleId) SELECT id, (SELECT id FROM "Role" WHERE name = 'SEKRETARIS') FROM "User" WHERE nrp = '2426600046'; -- 2426600046 Ahmad Riki Afiqoh Rasyad = Sekretaris

COMMIT;
