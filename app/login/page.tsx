"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { CoverLabel, ThemeToggle } from "../components/entry/shared";
import { ArrowLeftIcon, EyeIcon, EyeOffIcon } from "../components/icons";
import { useClassInfo, useSession } from "../components/Providers";
import { BrandMark } from "../components/ui";
import { api } from "../lib/api-client";
import { cx, pad2 } from "../lib/utils";
import "../entry.css";

/** Lama cap "Hadir" terlihat sebelum pindah halaman */
const STAMP_MS = 700;

const formatClock = (date: Date) =>
  `${pad2(date.getHours())}.${pad2(date.getMinutes())}.${pad2(date.getSeconds())}`;

type FieldErrors = { identifier?: string; password?: string };

/** Halaman 2: Login */
export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useSession();
  const { classInfo } = useClassInfo();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [shake, setShake] = useState(false);
  const [clock, setClock] = useState("--.--.--");
  const identifierRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const checkCapsLock = (e: KeyboardEvent<HTMLInputElement>) => {
    // Event dari autofill tidak selalu punya getModifierState
    setCapsLock(e.getModifierState?.("CapsLock") ?? false);
  };
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;

    const idTrim = identifier.trim();
    const nextErrors: FieldErrors = {
      identifier: idTrim ? undefined : "Isi email atau NRP kamu.",
      password: password ? undefined : "Isi password kamu.",
    };
    setError("");
    setFieldErrors(nextErrors);
    if (nextErrors.identifier || nextErrors.password) setShake(true);
    if (nextErrors.identifier) {
      identifierRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }

    setBusy(true);
    const res = await api.login(idTrim, password);
    if (!res.ok) {
      // Tanpa status berarti permintaan tidak sampai ke server
      setError(
        res.status
          ? res.error || "Gagal masuk. Periksa kembali akunmu."
          : "Tidak bisa terhubung ke server. Periksa koneksimu, lalu coba lagi."
      );
      setBusy(false);
      setShake(true);
      if (res.status === 401) passwordRef.current?.select();
      return;
    }

    setStamped(true);
    const reduced =
      document.documentElement.dataset.motion === "reduce" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    await Promise.all([refresh(), new Promise((r) => setTimeout(r, reduced ? 0 : STAMP_MS))]);
    if (res.data.user.mustChangePassword) {
      router.replace("/pengaturan?ganti-password=1");
    } else {
      router.replace("/dashboard");
    }
  };

    return (
    <div className="login">
      <header className="login-top">
        <Link href="/" className="login-back">
          <ArrowLeftIcon size={18} />
          Halaman depan
        </Link>
        <div className="login-tools">
          <span suppressHydrationWarning>{clock}</span>
          <ThemeToggle />
        </div>
      </header>

      <main className="login-main">
        <div
          className={cx("book", shake && "shake")}
          onAnimationEnd={(e) => e.animationName === "book-shake" && setShake(false)}
        >
          <div className="cover book-cover">
            <BrandMark />
            <CoverLabel name={identifier} />
          </div>

          <section className="book-page" aria-labelledby="login-title">
            <h1 id="login-title">Masuk</h1>
            <p className="login-lead">
              Pakai email atau NRP yang terdaftar{classInfo ? ` di kelas ${classInfo.name}` : ""}.
            </p>

          {/* method="post": password tidak ikut ke URL bila form terkirim sebelum halaman siap */}
          <form className="login-form" method="post" onSubmit={handleSubmit} noValidate>
            {error && (
              <div role="alert" className="login-error">
                {error}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="login-id">Email atau NRP</label>
              <input
                ref={identifierRef}
                id="login-id"
                name="username"
                className="input"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="next"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
                }}
                readOnly={busy}
                aria-invalid={fieldErrors.identifier ? true : undefined}
                aria-describedby={fieldErrors.identifier ? "login-id-error" : undefined}
              />
              {fieldErrors.identifier && (
                <p id="login-id-error" className="field-error">
                  {fieldErrors.identifier}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="login-pw">Password</label>
              <div className="input-wrap">
                <input
                  ref={passwordRef}
                  id="login-pw"
                  name="password"
                  className="input"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  onKeyDown={checkCapsLock}
                  onKeyUp={checkCapsLock}
                  onBlur={() => setCapsLock(false)}
                  readOnly={busy}
                  aria-invalid={fieldErrors.password ? true : undefined}
                  aria-describedby={fieldErrors.password ? "login-pw-error" : undefined}
                />
                <button
                  type="button"
                  className="input-toggle"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  aria-controls="login-pw"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="login-pw-error" className="field-error">
                  {fieldErrors.password}
                </p>
              )}
              <p className="field-hint" aria-live="polite">
                {capsLock ? "Caps Lock sedang aktif." : ""}
              </p>
            </div>

            <button type="submit" className="btn btn-solid btn-lg btn-block" disabled={busy}>
              {stamped ? "Berhasil masuk" : busy ? "Memeriksa..." : "Masuk"}
            </button>
          </form>

            <p className="login-help">Lupa password? Minta admin kelas membuatkan password sementara.</p>

            {stamped && (
              <div className="stamp" role="status">
                <strong>HADIR</strong>
                <span suppressHydrationWarning>pukul {clock.slice(0, 5)}</span>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
