"use client";

import Link from "next/link";
import { CalendarIcon, ChevronRightIcon, DocIcon, MegaphoneIcon, TasksIcon, WalletIcon } from "../icons";
import { BrandMark } from "../ui";
import NotebookDemo from "./NotebookDemo";
import { CoverLabel, ThemeToggle } from "./shared";

const CONTENTS = [
  {
    Icon: CalendarIcon,
    title: "Jadwal",
    body: "Kuliah satu minggu dalam satu tabel. Pengurus bisa menggeser jam, dan bentrok langsung terdeteksi.",
    by: "Ketua, sekretaris, PJ mata kuliah",
  },
  {
    Icon: TasksIcon,
    title: "Tugas",
    body: "Tenggat, lampiran PDF, dan pengumpulan. Status selesai dicatat untuk tiap mahasiswa.",
    by: "Ketua, PJ mata kuliah",
  },
  {
    Icon: DocIcon,
    title: "Materi",
    body: "Folder per mata kuliah. Unggah sekali, seisi kelas bisa mengunduh.",
    by: "Ketua, PJ mata kuliah",
  },
  {
    Icon: WalletIcon,
    title: "Kas",
    body: "Iuran per minggu dan pengeluaran kelas, terbuka untuk diperiksa anggota.",
    by: "Bendahara",
  },
  {
    Icon: MegaphoneIcon,
    title: "Pengumuman",
    body: "Yang penting disematkan di atas, dengan tanda mana yang belum kamu baca.",
    by: "Ketua, sekretaris",
  },
];

export default function LandingPage() {
  return (
    <div className="lp">
      <a href="#utama" className="skip-link">
        Lompat ke isi
      </a>
      <header className="lp-bar">
        <BrandMark />
        <div className="lp-bar-actions">
          <ThemeToggle />
          <Link href="/login" className="btn btn-outline">
            Masuk
          </Link>
        </div>
      </header>

      <main id="utama">
        <section className="lp-hero" aria-labelledby="lp-title">
          <div className="lp-intro">
            <h1 id="lp-title">
              Urusan satu kelas, dalam <span className="stabilo">satu buku.</span>
            </h1>
            <p>Jadwal, tugas, materi, kas, dan pengumuman kelasmu. Tidak perlu lagi menggulir grup chat untuk mencarinya.</p>
            <div className="lp-actions">
              <Link href="/login" className="btn btn-solid btn-lg">
                Masuk ke kelas
                <ChevronRightIcon size={18} />
              </Link>
              <a href="#daftar-isi" className="btn btn-outline btn-lg">
                Lihat isinya
              </a>
            </div>
          </div>
          <NotebookDemo />
        </section>

        <section className="lp-contents" id="daftar-isi" aria-labelledby="isi-title">
          <h2 id="isi-title">Daftar isi</h2>
          <p className="lp-sub">Tiap bagian punya pengisinya sendiri. Anggota lain tinggal membuka.</p>
          <ul>
            {CONTENTS.map(({ Icon, title, body, by }) => (
              <li key={title}>
                <h3>
                  <Icon size={22} />
                  <span className="stabilo-scroll">{title}</span>
                </h3>
                <p>{body}</p>
                <p className="lp-by">
                  <span>Diisi oleh</span> {by}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lp-close" aria-labelledby="tutup-title">
          <div className="cover lp-cover">
            <CoverLabel />
          </div>
          <div className="lp-close-text">
            <h2 id="tutup-title">Bukunya sudah ada. Tinggal tulis namamu.</h2>
            <p>Masuk dengan email atau NRP yang didaftarkan admin kelas. Nyaman juga dibaca malam hari atau dengan teks besar.</p>
            <Link href="/login" className="btn btn-solid btn-lg">
              Buka bukuku
              <ChevronRightIcon size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="lp-foot">Portal Akademik</footer>
    </div>
  );
}