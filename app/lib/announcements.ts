import type { AnnouncementDto } from "./api-client";
import type { CategoryTone } from "./data";

export type Category = "Akademik" | "Kegiatan" | "Kas" | "Umum";

export type Announcement = {
  id: string;
  title: string;
  body: string;
  cat: Category;
  author: string;
  publishedAt: string;
  pinned: boolean;
  read: boolean;
  important: boolean;
  when?: string;
  place?: string;
};

export const CATEGORIES: Category[] = ["Akademik", "Kegiatan", "Kas", "Umum"];

export const CAT_COLOR: Record<Category, CategoryTone> = {
  Akademik: "blue",
  Kegiatan: "pink",
  Kas: "green",
  Umum: "peach",
};

export function mapAnnouncementDto(dto: AnnouncementDto): Announcement {
  const cat: Category = CATEGORIES.includes(dto.category) ? dto.category : "Umum";
  return {
    id: dto.id,
    title: dto.title,
    body: dto.body,
    cat,
    author: dto.author,
    publishedAt: dto.publishedAt,
    pinned: dto.isPinned,
    read: dto.read,
    important: dto.priority === "high",
    when: dto.whenText ?? undefined,
    place: dto.place ?? undefined,
  };
}

/** Urutan terbaru berdasarkan tanggal publikasi */
export const sortNewest = (a: Announcement, b: Announcement) =>
  new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
