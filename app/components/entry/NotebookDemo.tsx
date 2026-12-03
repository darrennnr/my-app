"use client";

import { useEffect, useState, type CSSProperties, type KeyboardEvent } from "react";
import { cx } from "../../lib/utils";

const PAGE_MS = 4200;

type Row = { mark: string; title: string; meta: string; flag?: string; tone?: "ok" | "bad" | "warn" };

/* Isi di bawah ini hanya contoh tampilan, bukan data kelas */
const PAGES: { id: string; tab: string; title: string; rows: Row[] }[] = [
  {
    id: "jadwal",
    tab: "Jadwal",
    title: "Jadwal hari Senin",
    rows: [
      { mark: "07.30", title: "Basis Data", meta: "Ruang 3.02" },
      { mark: "10.00", title: "Jaringan Komputer", meta: "Lab 1" },
      { mark: "13.00", title: "Statistika", meta: "Ruang 2.05" },
    ],
  },
  {
    id: "tugas",
    tab: "Tugas",
    title: "Tugas minggu ini",
    rows: [
      { mark: "Sel", title: "Laporan normalisasi", meta: "Basis Data", flag: "Belum", tone: "bad" },
      { mark: "Kam", title: "Latihan subnetting", meta: "Jaringan Komputer", flag: "Selesai", tone: "ok" },
      { mark: "Jum", title: "Soal peluang", meta: "Statistika", flag: "Belum", tone: "bad" },
    ],
  },
  {
    id: "materi",
    tab: "Materi",
    title: "Berkas terbaru",
    rows: [
      { mark: "PDF", title: "Slide pertemuan 9", meta: "Basis Data" },
      { mark: "ZIP", title: "Berkas praktikum", meta: "Jaringan Komputer" },
      { mark: "DOC", title: "Ringkasan distribusi", meta: "Statistika" },
    ],
  },
  {
    id: "kas",
    tab: "Kas",
    title: "Iuran mingguan",
    rows: [
      { mark: "M-1", title: "Minggu pertama", meta: "Rp10.000", flag: "Lunas", tone: "ok" },
      { mark: "M-2", title: "Minggu kedua", meta: "Rp10.000", flag: "Lunas", tone: "ok" },
      { mark: "M-3", title: "Minggu ketiga", meta: "Rp10.000", flag: "Belum", tone: "bad" },
    ],
  },
  {
    id: "info",
    tab: "Info",
    title: "Pengumuman",
    rows: [
      { mark: "Baru", title: "Kelas dipindah ke Lab 1", meta: "Dari sekretaris", flag: "Disematkan", tone: "warn" },
      { mark: "Sen", title: "Kumpulkan KRS", meta: "Dari ketua kelas" },
      { mark: "Jum", title: "Rapat kelas pukul 15.00", meta: "Dari ketua kelas" },
    ],
  },
];

const motionReduced = () =>
  document.documentElement.dataset.motion === "reduce" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Buku contoh dengan indeks samping: halaman berganti sendiri sampai dijeda atau dipilih */
export default function NotebookDemo() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hold, setHold] = useState(false);
  const page = PAGES[index];

  // Mulai otomatis hanya bila pengguna tidak meminta gerak dikurangi
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPlaying(!motionReduced()));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!playing || hold) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % PAGES.length), PAGE_MS);
    return () => clearTimeout(timer);
  }, [playing, hold, index]);

  const select = (i: number) => {
    setIndex(i);
    setPlaying(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = ["ArrowRight", "ArrowDown"].includes(e.key)
      ? 1
      : ["ArrowLeft", "ArrowUp"].includes(e.key)
        ? -1
        : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + PAGES.length) % PAGES.length;
    select(next);
    document.getElementById(`demo-tab-${PAGES[next].id}`)?.focus();
  };

  return (
    <figure className="demo">
      <div
        className="demo-book"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
        onPointerLeave={() => setHold(false)}
        onFocus={() => setHold(true)}
        onBlur={() => setHold(false)}
      >
        <div className="demo-tabs" role="tablist" aria-label="Contoh halaman" onKeyDown={onKeyDown}>
          {PAGES.map((p, i) => (
            <button
              key={p.id}
              id={`demo-tab-${p.id}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls="demo-page"
              tabIndex={i === index ? 0 : -1}
              className={cx("demo-tab", i === index && "on")}
              onClick={() => select(i)}
            >
              {p.tab}
            </button>
          ))}
        </div>

        <div className="demo-paper">
          {/* key: halaman dipasang ulang supaya animasi balik halaman berjalan lagi */}
          <div className="demo-page" id="demo-page" role="tabpanel" aria-labelledby={`demo-tab-${page.id}`} key={page.id}>
            <h2>{page.title}</h2>
            <ul>
              {page.rows.map((row, i) => (
                <li key={row.title} style={{ "--i": i } as CSSProperties}>
                  <span className="demo-mark">{row.mark}</span>
                  <span className="demo-text">
                    <strong>{row.title}</strong>
                    <small>{row.meta}</small>
                  </span>
                  {row.flag && <span className={cx("pill sm", row.tone)}>{row.flag}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <figcaption>
        <span>Contoh tampilan, bukan data kelasmu.</span>
        <button type="button" className="demo-play" onClick={() => setPlaying((v) => !v)}>
          {playing ? "Jeda" : "Putar otomatis"}
        </button>
      </figcaption>
    </figure>
  );
}