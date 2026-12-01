"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BrandMark } from "./components/ui";
import { api } from "./lib/api-client";

const SPLASH_DURATION_MS = 1000;

/** Halaman 1: Splash screen, mengarah ke /dashboard jika sudah login atau /login jika belum */
export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const minDelay = new Promise((r) => setTimeout(r, SPLASH_DURATION_MS));
    Promise.all([api.me(), minDelay]).then(([res]) => {
      if (!active) return;
      router.replace(res.ok ? "/dashboard" : "/login");
    });
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="center-screen">
      <BrandMark />
    </div>
  );
}
