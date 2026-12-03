import { redirect } from "next/navigation";
import LandingPage from "./components/entry/LandingPage";
import { getSession } from "./lib/server/auth";
import "./entry.css";

/**
 * Halaman 1: landing page (pengganti splash screen).
 * Pengguna yang sudah masuk langsung diarahkan di server, tanpa layar tunggu.
 */
export default async function HomePage() {
  const session = await getSession();
  if (session) redirect("/dashboard");
  return <LandingPage />;
}