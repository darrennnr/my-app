import type { CSSProperties } from "react";

/**
 * Sumber tunggal seluruh warna aplikasi.
 *
 * Dunia visual: buku tulis. Kertas krem hangat, tinta biru-hitam, pulpen biru
 * untuk aksi, garis margin merah untuk penanda, garis buku biru pucat untuk
 * pemisah, dan stabilo kuning untuk apa pun yang sedang dipilih.
 *
 * Setiap key menjadi CSS variable `--<key>`. Semua palet (terang, gelap,
 * kontras tinggi) dirangkai menjadi satu stylesheet (`themeCss`) yang
 * disuntik lewat <style> di app/layout.tsx. Pakai lewat `var(--<key>)` di CSS
 * atau lewat helper `color()` di TSX. Jangan menulis kode warna di file lain.
 */

export const colors = {
  /* Surface: kertas */
  surface: "#f4f1ea",
  "surface-2": "#e9e4d8",
  "surface-hover": "#f8f5ef",
  card: "#fcfaf5",

  /* Teks: tinta */
  ink: "#1a2038",
  "ink-2": "#383f5e",
  "ink-3": "#51587a",
  muted: "#636a88",

  /* Primary: pulpen biru (aksi utama) */
  primary: "#1c3a9a",
  "primary-2": "#152d7c",
  "primary-soft": "#d3daee",
  "on-primary": "#ffffff",
  "on-primary-muted": "rgba(255, 255, 255, 0.78)",
  "on-primary-faint": "rgba(255, 255, 255, 0.6)",

  /* Accent (tautan, fokus) */
  accent: "#2447bd",
  "accent-soft": "#dde4f6",
  "accent-ink": "#1a3490",
  "accent-wash": "rgba(36, 71, 189, 0.06)",

  /* Kategori: latar pastel + teks */
  "cat-blue": "#dce4f6",
  "cat-blue-ink": "#1e3a8a",
  "cat-peach": "#f8e2c0",
  "cat-peach-ink": "#8a4a0a",
  "cat-pink": "#f5dae0",
  "cat-pink-ink": "#8a2a45",
  "cat-pink-solid": "#c2416b",
  "cat-green": "#d7e9dc",
  "cat-green-ink": "#1f5c3d",
  "cat-purple": "#e4ddf1",
  "cat-purple-ink": "#4f3388",
  "cat-teal": "#d1e8e5",
  "cat-teal-ink": "#0f5a55",
  "cat-indigo": "#dbe0f4",
  "cat-indigo-ink": "#33409a",

  /* Status */
  ok: "#2e7352",
  "ok-soft": "#d7e9dc",
  "ok-ink": "#1f5c3d",
  warn: "#b0741a",
  "warn-soft": "#f6e5b5",
  "warn-ink": "#76490a",
  bad: "#b83a2a",
  "bad-soft": "#f6dad3",
  "bad-ink": "#8f2a1d",

  /* Garis & penanda khas buku tulis */
  line: "rgba(26, 32, 56, 0.14)",
  "line-strong": "rgba(26, 32, 56, 0.34)",
  rule: "#d3dbee",
  margin: "#d4503e",
  hl: "#f7e7b0",

  /* Sampul buku (landing & login) */
  cover: "#1c3a9a",
  "on-cover": "#fcfaf5",
  "cover-line": "rgba(252, 250, 245, 0.13)",

  /* Overlay & garis bantu */
  overlay: "rgba(26, 32, 56, 0.5)",
  glass: "rgba(252, 250, 245, 0.72)",
  "grid-line": "rgba(26, 32, 56, 0.16)",
  "grid-line-soft": "rgba(26, 32, 56, 0.08)",
  "drag-outline": "rgba(26, 32, 56, 0.55)",

  /* Window (halaman detail), dipertahankan agar token lama tidak rusak */
  "window-close": "#fca5a5",
  "window-min": "#fcd34d",
  "window-max": "#86efac",

  /* Pratinjau PDF */
  "pdf-canvas": "#e7e2d5",
  paper: "#fffdf8",
  "paper-line": "#ebe6d9",
  "paper-line-strong": "#d6cfbd",

  /* Ilustrasi brand (dipertahankan untuk kompatibilitas) */
  "brand-blob": "#dfe5f6",
  "wave-1": "#f4f1ea",
  "wave-2": "#ede8dc",
  "wave-3": "#e6e0d2",
  "wave-4": "#f0ece2",
} as const;

/** Shadow memakai warna ink, jadi ikut dikelola di file ini */
export const shadows = {
  "shadow-xs": "0 1px 0 rgba(26, 32, 56, 0.05)",
  "shadow-sm": "0 1px 2px rgba(26, 32, 56, 0.1)",
  shadow: "0 2px 6px rgba(26, 32, 56, 0.08), 0 1px 2px rgba(26, 32, 56, 0.06)",
  "shadow-md":
    "0 14px 30px -8px rgba(26, 32, 56, 0.24), 0 3px 8px rgba(26, 32, 56, 0.08)",
  "shadow-sticky": "6px 0 8px -6px rgba(26, 32, 56, 0.14)",
} as const;

export type ColorToken = keyof typeof colors;
export type ShadowToken = keyof typeof shadows;

/** Palet gelap ("malam belajar"): hanya token yang berbeda dari palet terang */
export const darkColors: Partial<Record<ColorToken, string>> = {
  surface: "#0f1428",
  "surface-2": "#1c2340",
  "surface-hover": "#151b34",
  card: "#161c36",

  ink: "#eeeadf",
  "ink-2": "#d0ccbf",
  "ink-3": "#a6aac2",
  muted: "#8e93ad",

  primary: "#9fb4ff",
  "primary-2": "#bccaff",
  "primary-soft": "#2a3358",
  "on-primary": "#0f1633",
  "on-primary-muted": "rgba(15, 22, 51, 0.78)",
  "on-primary-faint": "rgba(15, 22, 51, 0.6)",

  accent: "#8fa8ff",
  "accent-soft": "rgba(143, 168, 255, 0.16)",
  "accent-ink": "#b6c6ff",
  "accent-wash": "rgba(143, 168, 255, 0.08)",

  "cat-blue": "rgba(143, 168, 255, 0.16)",
  "cat-blue-ink": "#b6c6ff",
  "cat-peach": "rgba(240, 170, 80, 0.16)",
  "cat-peach-ink": "#f5c98a",
  "cat-pink": "rgba(240, 130, 160, 0.16)",
  "cat-pink-ink": "#f5b0c4",
  "cat-pink-solid": "#e0658c",
  "cat-green": "rgba(110, 200, 150, 0.16)",
  "cat-green-ink": "#9fdcb9",
  "cat-purple": "rgba(180, 150, 240, 0.16)",
  "cat-purple-ink": "#cdb8f5",
  "cat-teal": "rgba(90, 200, 190, 0.16)",
  "cat-teal-ink": "#8fdcd4",
  "cat-indigo": "rgba(140, 150, 240, 0.16)",
  "cat-indigo-ink": "#b5bcf7",

  ok: "#6fcf9a",
  "ok-soft": "rgba(111, 207, 154, 0.16)",
  "ok-ink": "#9fdcb9",
  warn: "#e8bf5a",
  "warn-soft": "rgba(232, 191, 90, 0.16)",
  "warn-ink": "#f0d487",
  bad: "#f08a78",
  "bad-soft": "rgba(240, 138, 120, 0.16)",
  "bad-ink": "#f5b0a3",

  line: "rgba(238, 234, 223, 0.14)",
  "line-strong": "rgba(238, 234, 223, 0.34)",
  rule: "rgba(150, 170, 240, 0.2)",
  margin: "#e86f5c",
  hl: "rgba(232, 191, 90, 0.22)",

  cover: "#222f66",
  "on-cover": "#eeeadf",
  "cover-line": "rgba(238, 234, 223, 0.1)",

  overlay: "rgba(5, 8, 20, 0.65)",
  glass: "rgba(255, 255, 255, 0.07)",
  "grid-line": "rgba(238, 234, 223, 0.14)",
  "grid-line-soft": "rgba(238, 234, 223, 0.07)",
  "drag-outline": "rgba(238, 234, 223, 0.55)",

  "pdf-canvas": "#0b1022",
  paper: "#eeeadf",
  "paper-line": "#d6d2c5",
  "paper-line-strong": "#b9b4a4",

  "brand-blob": "#1d2850",
  "wave-1": "#0f1428",
  "wave-2": "#121a33",
  "wave-3": "#151d3a",
  "wave-4": "#0d1226",
};

export const darkShadows: Record<ShadowToken, string> = {
  "shadow-xs": "0 1px 0 rgba(0, 0, 0, 0.3)",
  "shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.45)",
  shadow: "0 2px 6px rgba(0, 0, 0, 0.4), 0 1px 2px rgba(0, 0, 0, 0.3)",
  "shadow-md":
    "0 14px 30px -8px rgba(0, 0, 0, 0.6), 0 3px 8px rgba(0, 0, 0, 0.3)",
  "shadow-sticky": "6px 0 8px -6px rgba(0, 0, 0, 0.5)",
};

/** Kontras tinggi (terang) */
const contrastLight: Partial<Record<ColorToken, string>> = {
  ink: "#0a0e20",
  "ink-2": "#1a2038",
  "ink-3": "#2e3555",
  muted: "#444b6a",
  "surface-2": "#cfc9b9",
  accent: "#1a3490",
  "accent-ink": "#122670",
  "cat-blue-ink": "#122670",
  "cat-peach-ink": "#5f3406",
  "cat-pink-ink": "#6a1c34",
  "cat-green-ink": "#133f29",
  "cat-purple-ink": "#3a2268",
  "cat-teal-ink": "#0a3f3b",
  "cat-indigo-ink": "#222b73",
  ok: "#1f5c3d",
  "ok-ink": "#133f29",
  warn: "#76490a",
  "warn-ink": "#573405",
  bad: "#8f2a1d",
  "bad-ink": "#6b1d13",
  line: "rgba(26, 32, 56, 0.5)",
  "line-strong": "rgba(26, 32, 56, 0.75)",
  rule: "#aebbe0",
  "grid-line": "rgba(26, 32, 56, 0.3)",
  "grid-line-soft": "rgba(26, 32, 56, 0.18)",
};

/** Kontras tinggi (gelap) */
const contrastDark: Partial<Record<ColorToken, string>> = {
  ink: "#ffffff",
  "ink-2": "#f3f0e6",
  "ink-3": "#e0dcd0",
  muted: "#c8c8d6",
  "surface-2": "#3a4470",
  "surface-hover": "#1c2340",
  accent: "#b6c6ff",
  "accent-ink": "#d6dfff",
  "cat-blue-ink": "#d6dfff",
  "cat-peach-ink": "#fbe0b8",
  "cat-pink-ink": "#fbd0de",
  "cat-green-ink": "#c6f0d8",
  "cat-purple-ink": "#e6dafb",
  "cat-teal-ink": "#c0f0ea",
  "cat-indigo-ink": "#d4d8fb",
  ok: "#9fe3bd",
  "ok-ink": "#c6f0d8",
  warn: "#f5d98a",
  "warn-ink": "#fae9b4",
  bad: "#f8b3a6",
  "bad-ink": "#fcd2c9",
  line: "rgba(255, 255, 255, 0.55)",
  "line-strong": "rgba(255, 255, 255, 0.8)",
  rule: "rgba(180, 195, 250, 0.45)",
  "grid-line": "rgba(255, 255, 255, 0.32)",
  "grid-line-soft": "rgba(255, 255, 255, 0.18)",
};

/** Referensi CSS variable untuk dipakai di style inline: color("accent") -> "var(--accent)" */
export const color = (token: ColorToken) => `var(--${token})`;

const block = (
  selector: string,
  vars: Record<string, string | undefined>,
  extra = "",
) =>
  `${selector}{${Object.entries(vars)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `--${key}:${value}`)
    .join(";")};${extra}}`;

/**
 * Stylesheet seluruh palet. Urutan penting: yang belakangan menang.
 * Dipasang sebagai <style> di app/layout.tsx; tema dipilih lewat atribut
 * `data-theme` dan `data-contrast` pada <html>.
 */
export const themeCss = [
  block(":root", { ...colors, ...shadows }, "color-scheme:light"),
  block(
    ':root[data-theme="dark"]',
    { ...darkColors, ...darkShadows },
    "color-scheme:dark",
  ),
  block(':root[data-contrast="high"]', contrastLight),
  block(':root[data-theme="dark"][data-contrast="high"]', contrastDark),
].join("\n");

/** @deprecated Diganti `themeCss`. Dipertahankan agar import lama tidak rusak. */
export const themeVars = Object.fromEntries(
  Object.entries({ ...colors, ...shadows }).map(([key, value]) => [
    `--${key}`,
    value,
  ]),
) as unknown as CSSProperties;
