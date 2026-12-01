import type { CategoryTone } from "./data";
import type { NotifyKey } from "./preferences";

export type NotifType = NotifyKey | "sistem";

export type AppNotification = {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  createdAt: string;
  time: string;
  href: string;
  read: boolean;
  important?: boolean;
};

export const NOTIF_TYPES: NotifType[] = ["tugas", "jadwal", "kas", "pengumuman", "materi", "sistem"];

export const NOTIF_LABEL: Record<NotifType, string> = {
  tugas: "Tugas",
  jadwal: "Jadwal",
  kas: "Kas",
  pengumuman: "Pengumuman",
  materi: "Materi",
  sistem: "Sistem",
};

export const NOTIF_TONE: Record<NotifType, CategoryTone> = {
  tugas: "blue",
  jadwal: "pink",
  kas: "green",
  pengumuman: "peach",
  materi: "blue",
  sistem: "peach",
};

export const isNotifEnabled = (type: NotifType, notify: Record<NotifyKey, boolean>) =>
  type === "sistem" || notify[type];

/** Terbaru dulu */
export const sortNewest = (a: AppNotification, b: AppNotification) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

export const GROUPS = ["Hari ini", "Kemarin", "Sebelumnya"] as const;
export type GroupLabel = (typeof GROUPS)[number];
