"use client";

import { MoonIcon, SunIcon } from "../icons";
import { useClassInfo, usePreferences } from "../Providers";

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = usePreferences();
  const isDark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
      title={isDark ? "Mode terang" : "Mode gelap"}
      onClick={toggleTheme}
    >
      {isDark ? <SunIcon size={22} /> : <MoonIcon size={22} />}
    </button>
  );
}

/** Label nama di sampul buku tulis. `name` terisi mengikuti ketikan di form login. */
export function CoverLabel({ name = "" }: { name?: string }) {
  const { classInfo } = useClassInfo();
  const rows = [
    { key: "Nama", value: name, live: true },
    { key: "Kelas", value: classInfo?.name ?? "" },
    { key: "Semester", value: classInfo?.semester ?? "" },
  ];
  return (
    <dl className="label">
      {rows.map((row) => (
        // Baris nama hanya cermin visual dari input, jadi disembunyikan dari pembaca layar
        <div className="label-row" key={row.key} aria-hidden={row.live || undefined}>
          <dt>{row.key}</dt>
          <dd className={row.live ? "label-live" : undefined}>
            <span>{row.value}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}