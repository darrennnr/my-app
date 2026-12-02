"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import type { CategoryTone, TaskStatus } from "../lib/data";
import { formatDateLineWib } from "../lib/dates";
import { cx, formatNumber } from "../lib/utils";
import { ChevronRightIcon } from "./icons";

const noopSubscribe = () => () => {};
const useClientMounted = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

/** Baris tanggal WIB dinamis di atas judul halaman */
export function DateLine({ week }: { week?: number }) {
  const mounted = useClientMounted();
  const label = mounted ? formatDateLineWib(new Date(), week) : "";

  return (
    <p className="date-line" suppressHydrationWarning>
      {label || "\u00A0"}
    </p>
  );
}

/** Judul halaman (serif). Ikon diterima agar pemanggil lama tetap valid, tetapi tidak ditampilkan. */
export function PageTitle({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <h2 className="page-title">
      {icon}
      {children}
    </h2>
  );
}

type SectionTitleProps = {
  children: ReactNode;
  first?: boolean;
  href?: string;
  linkLabel?: string;
};

/** Judul bagian, opsional dengan tautan "lihat semua" di kanan */
export function SectionTitle({ children, first, href, linkLabel = "Lihat semua" }: SectionTitleProps) {
  return (
    <h3 className={cx("section-title", first && "first")}>
      {children}
      {href && (
        <Link href={href} className="link-more">
          {linkLabel}
          <ChevronRightIcon size={14} />
        </Link>
      )}
    </h3>
  );
}

/** Label kecil berwarna kategori */
export function Chip({ tone, small, children }: { tone?: CategoryTone; small?: boolean; children: ReactNode }) {
  return <span className={cx("chip", small && "sm", tone && `c-${tone}`)}>{children}</span>;
}

type PillTone = "ok" | "bad" | "warn";

/** Status berbentuk cap: teks selalu menjelaskan maknanya, warna hanya penegas */
export function Pill({ tone, small, children }: { tone: PillTone; small?: boolean; children: ReactNode }) {
  return (
    <span className={cx("pill", tone, small && "sm")}>
      <i />
      {children}
    </span>
  );
}

/** Pil status tugas: Selesai / Belum */
export function StatusPill({ status, small }: { status: TaskStatus; small?: boolean }) {
  return (
    <Pill tone={status} small={small}>
      {status === "ok" ? "Selesai" : "Belum"}
    </Pill>
  );
}

type StatCardProps = {
  label: string;
  value: ReactNode;
  accessory?: ReactNode;
  variant?: "dark";
};

/** Satu kolom ringkasan: label, nilai, dan aksesori kecil. Digambar sebagai sel pada satu strip buku besar. */
export function StatCard({ label, value, accessory, variant }: StatCardProps) {
  return (
    <div className={cx("stat", variant)}>
      <div className="top">
        <span>{label}</span>
        {accessory}
      </div>
      <div className="num">{value}</div>
    </div>
  );
}

/** Strip ringkasan: 2 kolom (4 di layar lebar) atau 3 kolom tetap */
export function StatGrid({ cols = 4, children }: { cols?: 2 | 3 | 4; children: ReactNode }) {
  return <div className={cx("stat-grid", `cols-${cols}`)}>{children}</div>;
}

/** Nilai rupiah dengan awalan kecil: Rp443.000 */
export function Money({ value }: { value: number }) {
  return (
    <>
      <small>{value < 0 ? "-Rp" : "Rp"}</small>
      {formatNumber(value)}
    </>
  );
}

type ProgressBarProps = { value: number; tone?: "accent" | "ok"; label?: string };

export function ProgressBar({ value, tone = "accent", label }: ProgressBarProps) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span className={cx("progress-fill", tone === "ok" && "ok")} style={{ width: `${value}%` }} />
    </div>
  );
}

/** Lambang topi toga + nama aplikasi (splash & login) */
export function BrandMark() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden>
        <Image src="/favicon.webp" alt="" width={40} height={40} priority />
      </span>
      <span className="brand-name">Portal Akademik</span>
    </span>
  );
}