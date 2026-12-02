"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { EyeIcon, EyeOffIcon, MoonIcon, SunIcon } from "./components/icons";
import { usePreferences, useSession } from "./components/Providers";
import { BrandMark } from "./components/ui";
import { api } from "./lib/api-client";
import { CLASS_NAME } from "./lib/data";
import { pad2 } from "./lib/utils";

const formatClock = (date: Date) =>
  `${pad2(date.getHours())}.${pad2(date.getMinutes())}.${pad2(date.getSeconds())}`;

/** Halaman 2: Login */
export default function LoginPage() {
  const router = useRouter();
  const { resolvedTheme, toggleTheme } = usePreferences();
  const { refresh } = useSession();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [clock, setClock] = useState("--.--.--");
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const idTrim = identifier.trim();
    if (!idTrim || !password) {
      setError("Email / NRP dan password wajib diisi.");
      return;
    }

    setBusy(true);
    const res = await api.login(idTrim, password);
    if (!res.ok) {
      setError(res.error || "Gagal masuk. Periksa kembali akunmu.");
      setBusy(false);
      return;
    }

    await refresh();
    if (res.data.user.mustChangePassword) {
      router.replace("/pengaturan?ganti-password=1");
    } else {
      router.replace("/dashboard");
    }
  };

  return (
    <div className="login">
      <div className="login-top">
        <span suppressHydrationWarning>{clock}</span>
        <button
          type="button"
          className="icon-btn"
          aria-label={isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
          aria-pressed={isDark}
          onClick={toggleTheme}
        >
          {isDark ? <SunIcon size={22} /> : <MoonIcon size={22} />}
        </button>
      </div>

      <main className="login-main">
        <section className="login-sheet" aria-labelledby="login-title">
          <BrandMark />
          <h1 id="login-title">Masuk</h1>
          <p className="login-lead">Pakai email atau NRP yang terdaftar di kelas {CLASS_NAME}.</p>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div role="alert" className="login-error">
                {error}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="login-id">Email atau NRP</label>
              <input
                id="login-id"
                className="input"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={busy}
              />
            </div>

            <div className="form-field">
              <label htmlFor="login-pw">Password</label>
              <div className="input-wrap">
                <input
                  id="login-pw"
                  className="input"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                />
                <button
                  type="button"
                  className="input-toggle"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-solid btn-lg btn-block" disabled={busy}>
              {busy ? "Memproses..." : "Masuk"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}