import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Young_Serif } from "next/font/google";
import Providers from "./components/Providers";
import { initScript } from "./lib/preferences";
import { colors, themeCss } from "./lib/theme";
import "./globals.css";

/* Teks: grotesk humanis yang tetap terbaca di ukuran kecil */
const sans = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

/* Judul: serif hangat, dipakai hemat untuk judul halaman dan bagian */
const display = Young_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Portal Akademik",
  description:
    "Portal akademik mahasiswa: jadwal, tugas, materi, kas, dan pengumuman kelas.",
  icons: {
    icon: [
      { url: "/favicon.webp", type: "image/webp" },
      { url: "/logo.png", type: "image/png" },
    ],

    apple: [{ url: "/favicon.webp", type: "image/webp" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Tema default terang, jadi warna bilah browser tidak mengikuti tema perangkat
  themeColor: colors.surface,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: atribut data-* pada <html> diisi skrip inline sebelum hydrate
    <html
      lang="id"
      className={`${sans.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
