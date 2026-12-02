"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import AppShell from "../components/AppShell";
import {
  AccessibilityIcon,
  BellIcon,
  EditIcon,
  GearIcon,
  InfoIcon,
  LockIcon,
  LogoutIcon,
  MonitorIcon,
  MoonIcon,
  PaletteIcon,
  SunIcon,
  UserOutlineIcon,
} from "../components/icons";
import { useClassInfo, useNotifications, usePreferences, useSession } from "../components/Providers";
import { DateLine, PageTitle, SectionTitle } from "../components/ui";
import { api, type ClassInfoDto } from "../lib/api-client";
import { todayDateInputWib } from "../lib/dates";
import type { FontScale, NotifyKey, ThemeMode } from "../lib/preferences";
import { cx } from "../lib/utils";

type Option<T extends string> = { value: T; label: string; icon?: ReactNode };

function OptionGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="opt-group" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          className={cx("opt", value === option.value && "on")}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}

function ToggleRow({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string;
  desc?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="set-row">
      <div className="set-text">
        <div className="set-title" id={`${id}-t`}>
          {title}
        </div>
        {desc && (
          <p className="set-desc" id={`${id}-d`}>
            {desc}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-t`}
        aria-describedby={desc ? `${id}-d` : undefined}
        className={cx("switch", checked && "on")}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}

const THEME_OPTIONS: Option<ThemeMode>[] = [
  { value: "system", label: "Sistem", icon: <MonitorIcon size={22} /> },
  { value: "light", label: "Terang", icon: <SunIcon size={22} /> },
  { value: "dark", label: "Gelap", icon: <MoonIcon size={22} /> },
];

const aa = (px: number) => (
  <span className="opt-aa" style={{ fontSize: px }} aria-hidden>
    Aa
  </span>
);

const FONT_OPTIONS: Option<FontScale>[] = [
  { value: "sm", label: "Kecil", icon: aa(13) },
  { value: "md", label: "Normal", icon: aa(16) },
  { value: "lg", label: "Besar", icon: aa(19) },
  { value: "xl", label: "Sangat besar", icon: aa(22) },
];

type BoolPref = "highContrast" | "reduceMotion" | "underlineLinks" | "largeTargets" | "relaxedSpacing";

const A11Y_OPTIONS: { key: BoolPref; title: string; desc: string }[] = [
  { key: "highContrast", title: "Kontras tinggi", desc: "Teks dan garis lebih tegas agar mudah dibaca." },
  { key: "reduceMotion", title: "Kurangi animasi", desc: "Matikan transisi dan gerakan di seluruh aplikasi." },
  { key: "underlineLinks", title: "Garis bawah pada tautan", desc: "Tautan teks selalu diberi garis bawah." },
  { key: "largeTargets", title: "Tombol lebih besar", desc: "Area sentuh tombol diperbesar agar mudah ditekan." },
  { key: "relaxedSpacing", title: "Jarak teks renggang", desc: "Spasi baris, huruf, dan kata dilonggarkan." },
];

const NOTIFY_OPTIONS: { key: NotifyKey; title: string; desc: string }[] = [
  { key: "tugas", title: "Tugas", desc: "Tugas baru dan pengingat tenggat." },
  { key: "jadwal", title: "Jadwal", desc: "Pengingat sebelum kuliah dan praktikum." },
  { key: "kas", title: "Kas", desc: "Pengingat iuran dan rekap kas kelas." },
  { key: "pengumuman", title: "Pengumuman", desc: "Pengumuman dari dosen dan pengurus kelas." },
  { key: "materi", title: "Materi", desc: "Materi baru yang diunggah dosen." },
];

function ClassInfoForm({
  classInfo,
  onSaved,
}: {
  classInfo: ClassInfoDto | null;
  onSaved: () => Promise<void> | void;
}) {
  const [name, setName] = useState(classInfo?.name ?? "");
  const [semester, setSemester] = useState(classInfo?.semester ?? "");
  const [academicYear, setAcademicYear] = useState(classInfo?.academicYear ?? "");
  const [semesterStart, setSemesterStart] = useState(
    classInfo?.semesterStart ? todayDateInputWib(new Date(classInfo.semesterStart)) : ""
  );
  const [utsDate, setUtsDate] = useState(
    classInfo?.utsDate ? todayDateInputWib(new Date(classInfo.utsDate)) : ""
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !semester.trim() || !academicYear.trim()) {
      setError("Nama kelas, semester, dan tahun akademik wajib diisi.");
      return;
    }
    setBusy(true);
    const res = await api.classInfo.update({
      name: name.trim(),
      semester: semester.trim(),
      academicYear: academicYear.trim(),
      semesterStart: semesterStart || null,
      utsDate: utsDate || null,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan identitas kelas");
      return;
    }
    await onSaved();
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid" noValidate>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-field">
        <label htmlFor="ci-name">Nama kelas</label>
        <input
          id="ci-name"
          className="input"
          required
          placeholder="Contoh: TRI B 2026"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="form-grid two">
        <div className="form-field">
          <label htmlFor="ci-semester">Semester</label>
          <input
            id="ci-semester"
            className="input"
            required
            placeholder="Contoh: Semester 1"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="ci-year">Tahun akademik</label>
          <input
            id="ci-year"
            className="input"
            required
            placeholder="Contoh: 2026/2027"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          />
        </div>
      </div>
      <div className="form-grid two">
        <div className="form-field">
          <label htmlFor="ci-start">Mulai semester</label>
          <input
            id="ci-start"
            type="date"
            className="input"
            value={semesterStart}
            onChange={(e) => setSemesterStart(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="ci-uts">Tanggal UTS</label>
          <input
            id="ci-uts"
            type="date"
            className="input"
            value={utsDate}
            onChange={(e) => setUtsDate(e.target.value)}
          />
        </div>
      </div>
      <div className="act-row">
        <button type="submit" className="btn btn-solid" disabled={busy}>
          {busy ? "Menyimpan..." : "Simpan identitas kelas"}
        </button>
      </div>
    </form>
  );
}

/** Halaman Pengaturan */
export default function PengaturanPage() {
  const router = useRouter();
  const { user, logout, refresh } = useSession();
  const { classInfo, refresh: refreshClassInfo } = useClassInfo();
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  const { prefs, setPref, setNotify, reset } = usePreferences();
  const { unreadCount } = useNotifications();
  const [systemInfo, setSystemInfo] = useState<{
    version: string;
    database: "connected" | "disconnected";
    engine: string;
  } | null>(null);

  const [confirmOut, setConfirmOut] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdError, setPwdError] = useState("");
  const [pwdBusy, setPwdBusy] = useState(false);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void api.system.info().then((res) => {
      if (active && res.ok) setSystemInfo(res.data);
    });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!confirmOut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmOut(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmOut]);

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwdError("");
    if (!currentPassword || !newPassword) {
      setPwdError("Semua kolom password wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      setPwdError("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError("Konfirmasi password baru tidak cocok.");
      return;
    }
    setPwdBusy(true);
    const res = await api.changePassword(currentPassword, newPassword);
    setPwdBusy(false);
    if (!res.ok) {
      setPwdError(res.error || "Gagal mengganti password");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    await refresh();
    showToast("Password berhasil diperbarui");
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    router.replace("/login");
  };

  return (
    <AppShell>
      <DateLine />
      <PageTitle icon={<GearIcon size={24} />}>Pengaturan</PageTitle>

      <div className="prof-grid">
        <div className="prof-col">
          {/* Tampilan */}
          <section className="card prof-card" aria-labelledby="set-tampilan">
            <SectionTitle>
              <PaletteIcon size={20} />
              <span id="set-tampilan">Tampilan</span>
            </SectionTitle>

            <div className="set-row stack">
              <div className="set-text">
                <div className="set-title">Tema</div>
                <p className="set-desc">Pilih “Sistem” untuk mengikuti pengaturan perangkat.</p>
              </div>
              <OptionGroup label="Tema" value={prefs.theme} options={THEME_OPTIONS} onChange={(v) => setPref("theme", v)} />
            </div>

            <div className="set-row stack">
              <div className="set-text">
                <div className="set-title">Ukuran teks</div>
                <p className="set-desc">Berlaku di seluruh halaman.</p>
              </div>
              <OptionGroup
                label="Ukuran teks"
                value={prefs.fontScale}
                options={FONT_OPTIONS}
                onChange={(v) => setPref("fontScale", v)}
              />
              <div className="font-preview" aria-live="polite">
                <strong>Pratinjau</strong>
                Praktikum Algoritma dan Pemrograman dimulai pukul 09.00 di ruang SAW - 04.06.
              </div>
            </div>
          </section>

          {/* Aksesibilitas */}
          <section className="card prof-card" aria-labelledby="set-aksesibilitas">
            <SectionTitle>
              <AccessibilityIcon size={20} />
              <span id="set-aksesibilitas">Aksesibilitas</span>
            </SectionTitle>
            {A11Y_OPTIONS.map((item) => (
              <ToggleRow
                key={item.key}
                title={item.title}
                desc={item.desc}
                checked={prefs[item.key]}
                onChange={(value) => setPref(item.key, value)}
              />
            ))}
          </section>
        </div>

        <div className="prof-col">
          {/* Notifikasi */}
          <section className="card prof-card" aria-labelledby="set-notifikasi">
            <SectionTitle>
              <BellIcon size={20} />
              <span id="set-notifikasi">Notifikasi</span>
            </SectionTitle>
            {NOTIFY_OPTIONS.map((item) => (
              <ToggleRow
                key={item.key}
                title={item.title}
                desc={item.desc}
                checked={prefs.notify[item.key]}
                onChange={(value) => setNotify(item.key, value)}
              />
            ))}
            <div className="act-row" style={{ marginTop: "var(--sp-3)" }}>
              <Link href="/notifikasi" className="btn btn-outline">
                <BellIcon size={18} />
                Buka notifikasi{unreadCount > 0 ? ` (${unreadCount})` : ""}
              </Link>
            </div>
          </section>

          {/* Identitas Kelas (admin) */}
          {isAdmin && (
            <section className="card prof-card" aria-labelledby="set-kelas">
              <SectionTitle>
                <InfoIcon size={20} />
                <span id="set-kelas">Identitas Kelas</span>
              </SectionTitle>
              <ClassInfoForm
                key={classInfo?.id ?? "empty"}
                classInfo={classInfo}
                onSaved={async () => {
                  await refreshClassInfo();
                  showToast("Identitas kelas disimpan");
                }}
              />
            </section>
          )}

          {/* Akun */}
          <section className="card prof-card" aria-labelledby="set-akun">
            <SectionTitle>
              <UserOutlineIcon size={20} />
              <span id="set-akun">Akun</span>
            </SectionTitle>
            <div className="info-row">
              <span className="k">Nama</span>
              <span className="v">{user?.name || "—"}</span>
            </div>
            <div className="info-row">
              <span className="k">Email</span>
              <span className="v">{user?.email || "—"}</span>
            </div>
            <div className="info-row">
              <span className="k">NRP</span>
              <span className="v">{user?.nrp || "—"}</span>
            </div>
            <div className="info-row">
              <span className="k">Kelas</span>
              <span className="v">
                {classInfo ? `${classInfo.name} · ${classInfo.semester}` : "—"}
              </span>
            </div>
            <div className="act-row" style={{ marginTop: "var(--sp-3)" }}>
              <Link href="/profil/edit" className="btn btn-outline">
                <EditIcon size={18} />
                Edit profil
              </Link>
              <button type="button" className="btn btn-outline" onClick={() => setConfirmOut(true)}>
                <LogoutIcon size={18} />
                Keluar
              </button>
            </div>
          </section>

          {/* Ganti Password */}
          <section className="card prof-card" aria-labelledby="set-password">
            <SectionTitle>
              <LockIcon size={20} />
              <span id="set-password">Keamanan & Password</span>
            </SectionTitle>
            <form onSubmit={handleChangePassword} className="form-grid" noValidate>
              {pwdError && (
                <p className="field-error" role="alert">
                  {pwdError}
                </p>
              )}
              <div className="form-field">
                <label htmlFor="cur-pwd">Password saat ini</label>
                <input
                  id="cur-pwd"
                  type="password"
                  className="input"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="new-pwd">Password baru (min. 8 karakter)</label>
                <input
                  id="new-pwd"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="cfm-pwd">Konfirmasi password baru</label>
                <input
                  id="cfm-pwd"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <div className="act-row">
                <button type="submit" className="btn btn-solid" disabled={pwdBusy}>
                  {pwdBusy ? "Menyimpan..." : "Simpan password baru"}
                </button>
              </div>
            </form>
          </section>

          {/* Tentang */}
          <section className="card prof-card" aria-labelledby="set-tentang">
            <SectionTitle>
              <InfoIcon size={20} />
              <span id="set-tentang">Tentang</span>
            </SectionTitle>
            <div className="info-row">
              <span className="k">Aplikasi</span>
              <span className="v">Portal Akademik</span>
            </div>
            <div className="info-row">
              <span className="k">Versi</span>
              <span className="v">{systemInfo?.version ?? "Memuat..."}</span>
            </div>
            <div className="info-row">
              <span className="k">Data</span>
              <span className="v">
                {systemInfo
                  ? `Database ${systemInfo.engine} (${
                      systemInfo.database === "connected" ? "Terhubung" : "Tidak terhubung"
                    })`
                  : "Memeriksa koneksi database..."}
              </span>
            </div>
            <div className="act-row" style={{ marginTop: "var(--sp-3)" }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  reset();
                  showToast("Pengaturan tampilan dikembalikan ke bawaan");
                }}
              >
                Atur ulang tampilan
              </button>
            </div>
          </section>
        </div>
      </div>

      <div className="sr-only" aria-live="polite">
        {toast}
      </div>
      {toast && (
        <div className="toast" aria-hidden>
          {toast}
        </div>
      )}

      {confirmOut && (
        <div className="modal-bg" onClick={() => setConfirmOut(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Keluar dari akun"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Keluar dari akun?</h3>
            <p className="modal-text">Sesi login akan diakhiri dan kamu akan diarahkan ke halaman login.</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setConfirmOut(false)} autoFocus>
                Batal
              </button>
              <button className="btn btn-solid" onClick={handleLogout} disabled={loggingOut}>
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
