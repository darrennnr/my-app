"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { cx } from "../lib/utils";
import {
  BellIcon,
  CalendarIcon,
  CapIcon,
  CrossIcon,
  DocIcon,
  GearIcon,
  GridIcon,
  HomeIcon,
  ManageIcon,
  MegaphoneIcon,
  TasksIcon,
  UserCircleIcon,
  UserIcon,
  WalletIcon,
} from "./icons";
import { useClassInfo, useNotifications, useSession } from "./Providers";

const MANAGE_PERMS = [
  "schedule.manage",
  "task.manage",
  "material.manage",
  "user.manage",
  "agenda.manage",
];

type NavItem = {
  href: string;
  label: string;
  Icon: ComponentType<{ size?: number }>;
  perms?: string[];
  /** Tampil langsung di bilah bawah (mobile); sisanya masuk menu "Lainnya" */
  primary?: boolean;
};

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Beranda", Icon: HomeIcon, primary: true },
  { href: "/jadwal", label: "Jadwal", Icon: CalendarIcon, primary: true },
  { href: "/tugas", label: "Tugas", Icon: TasksIcon, primary: true },
  { href: "/materi", label: "Materi", Icon: DocIcon },
  { href: "/kas", label: "Kas", Icon: WalletIcon },
  { href: "/pengumuman", label: "Pengumuman", Icon: MegaphoneIcon, primary: true },
  { href: "/kelola", label: "Kelola", Icon: ManageIcon, perms: MANAGE_PERMS },
  { href: "/profil", label: "Profil", Icon: UserIcon },
];

type AppShellProps = {
  children: ReactNode;
  showSettings?: boolean;
};

export default function AppShell({ children, showSettings = true }: AppShellProps) {
  const pathname = usePathname();
  const { unreadCount } = useNotifications();
  const { user, hasPermission } = useSession();
  const { classInfo } = useClassInfo();
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const visibleNav = NAV.filter((item) => !item.perms || hasPermission(item.perms));
  const primaryNav = visibleNav.filter((item) => item.primary);
  const moreNav = visibleNav.filter((item) => !item.primary);
  const moreActive = moreNav.some((item) => isActive(item.href));

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  const initial = (user?.nickname || user?.name || "?").charAt(0).toUpperCase();

  return (
    <div className="surface">
      <a href="#konten" className="skip-link">
        Lewati ke konten utama
      </a>

      {/* Desktop: rel samping dengan label */}
      <aside className="rail">
        <Link href="/dashboard" className="rail-brand">
          <span className="brand-mark" aria-hidden>
            <Image src="/favicon.webp" alt="" width={40} height={40} priority />
          </span>
          <span className="brand-name">Portal Akademik</span>
        </Link>

        <nav className="rail-nav" aria-label="Navigasi utama">
          {visibleNav.map(({ href, label, Icon }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}>
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        {user && (
          <div className="rail-user">
            <span className="rail-avatar" aria-hidden>
              {initial}
            </span>
            <span className="rail-who">
              <strong>{user.nickname || user.name}</strong>
              <small>{user.nrp || user.email}</small>
            </span>
          </div>
        )}
      </aside>

      <div className="stage">
        <header className="topbar">
          <h1>
            {classInfo ? `${classInfo.name} · ${classInfo.semester}` : "Portal Akademik"}
          </h1>
          <div className="actions">
            {showSettings && (
              <Link
                href="/pengaturan"
                className="icon-btn"
                aria-label="Pengaturan"
                title="Pengaturan"
                aria-current={isActive("/pengaturan") ? "page" : undefined}
              >
                <GearIcon size={20} />
              </Link>
            )}
            <Link
              href="/notifikasi"
              className={cx("icon-btn", unreadCount > 0 && "has-dot")}
              aria-label={unreadCount > 0 ? `Notifikasi, ${unreadCount} belum dibaca` : "Notifikasi"}
              title="Notifikasi"
              aria-current={isActive("/notifikasi") ? "page" : undefined}
            >
              <BellIcon size={20} />
            </Link>
            <Link href="/profil" className="icon-btn" aria-label="Profil saya" title="Profil saya">
              <UserCircleIcon size={22} />
            </Link>
          </div>
        </header>

        <main id="konten" tabIndex={-1} className="content">
          {children}
        </main>
      </div>

      {/* Mobile: bilah bawah dengan label */}
      <nav className="tabbar" aria-label="Navigasi utama">
        {primaryNav.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className={cx("tab-item", isActive(href) && "active")}
            aria-current={isActive(href) ? "page" : undefined}
          >
            <span className="tab-ico">
              <Icon size={22} />
            </span>
            <span>{label}</span>
          </Link>
        ))}
        {moreNav.length > 0 && (
          <button
            type="button"
            className={cx("tab-item", moreActive && "active")}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            aria-controls="menu-lainnya"
            onClick={() => setMoreOpen(true)}
          >
            <span className="tab-ico">
              <GridIcon size={22} />
            </span>
            <span>Lainnya</span>
          </button>
        )}
      </nav>

      {moreOpen && (
        <div className="sheet-bg" onClick={() => setMoreOpen(false)}>
          <div
            id="menu-lainnya"
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu lainnya"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-head">
              <span>Menu lainnya</span>
              <button
                type="button"
                className="btn-ghost"
                aria-label="Tutup menu"
                onClick={() => setMoreOpen(false)}
                autoFocus
              >
                <CrossIcon size={18} />
              </button>
            </div>
            {moreNav.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                onClick={() => setMoreOpen(false)}
              >
                <Icon size={20} />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}