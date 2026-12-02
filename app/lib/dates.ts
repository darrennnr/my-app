/** Helper tanggal & waktu konsisten zona WIB (Asia/Jakarta, UTC+7) */

export const WIB_TZ = "Asia/Jakarta";

const wibParts = (date: Date) => {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: WIB_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour === "24" ? "0" : parts.hour),
    minute: Number(parts.minute),
  };
};

/** Tanggal kalender WIB sebagai epoch hari (UTC midnight dari tanggal WIB) */
export function wibDayEpoch(date: Date): number {
  const p = wibParts(date);
  return Date.UTC(p.year, p.month - 1, p.day);
}

/** Selisih hari kalender dalam WIB: target - base */
export function daysDiffWib(target: Date, base: Date = new Date()): number {
  return Math.round((wibDayEpoch(target) - wibDayEpoch(base)) / 86_400_000);
}

/** 0 = Minggu ... 6 = Sabtu dalam zona WIB */
export function wibDayOfWeek(date: Date = new Date()): number {
  const p = wibParts(date);
  return new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
}

/** Tanggal hari ini (zona WIB) dalam format input date: "YYYY-MM-DD" */
export function todayDateInputWib(base: Date = new Date()): string {
  const p = wibParts(base);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function formatIndoDateWib(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatIndoShortDateWib(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatIndoDayDateWib(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
}

export function formatIndoFullDateTimeWib(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  const datePart = new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
  const p = wibParts(d);
  const hh = String(p.hour).padStart(2, "0");
  const mm = String(p.minute).padStart(2, "0");
  return `${datePart} · ${hh}.${mm} WIB`;
}

export function formatTimeWib(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "--.--";
  const p = wibParts(d);
  return `${String(p.hour).padStart(2, "0")}.${String(p.minute).padStart(2, "0")}`;
}

export function relativeDayWib(dateInput: Date | string, base: Date = new Date()): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  const diff = daysDiffWib(d, base);
  if (diff === 0) return "Hari ini";
  if (diff === -1) return "Kemarin";
  if (diff === 1) return "Besok";
  return formatIndoDateWib(d);
}

export function notifGroupOfWib(dateInput: Date | string, base: Date = new Date()): "Hari ini" | "Kemarin" | "Sebelumnya" {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "Sebelumnya";
  const diff = daysDiffWib(d, base);
  if (diff >= 0) return "Hari ini";
  if (diff === -1) return "Kemarin";
  return "Sebelumnya";
}

export function formatDateLineWib(base: Date = new Date(), currentWeek?: number): string {
  const formatted = new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(base);
  return currentWeek ? `${formatted} · Minggu ${currentWeek}` : formatted;
}

/** Konversi input datetime-local ("2026-12-05T23:59") menjadi Date WIB (+07:00) jika tanpa offset */
export function parseWibDateTimeInput(value: string): Date {
  const trimmed = value.trim();
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    return new Date(trimmed);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}T23:59:00+07:00`);
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
    return new Date(`${trimmed}+07:00`);
  }
  return new Date(trimmed);
}
