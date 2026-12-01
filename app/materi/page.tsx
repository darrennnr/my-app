"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import { ChevronDownIcon, ChevronRightIcon, DocIcon, FolderOpenIcon, SearchIcon } from "../components/icons";
import { DateLine, PageTitle } from "../components/ui";
import { api, type MaterialFolderDto } from "../lib/api-client";

const SORT_OPTIONS = ["Terbaru", "Terlama", "A-Z"] as const;
type SortOption = (typeof SORT_OPTIONS)[number];

/** Halaman 6: Materi */
export default function MateriPage() {
  const [materi, setMateri] = useState<MaterialFolderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("Terbaru");

  useEffect(() => {
    let active = true;
    void api.materials.list().then((res) => {
      if (!active) return;
      if (res.ok) setMateri(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const list = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = materi.filter((m) =>
      `${m.title} ${m.dosen}`.toLowerCase().includes(term)
    );
    if (sort === "Terlama") {
      return [...filtered].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }
    if (sort === "A-Z") {
      return [...filtered].sort((a, b) =>
        a.title.localeCompare(b.title, "id", { numeric: true })
      );
    }
    return [...filtered].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [materi, query, sort]);

  return (
    <AppShell showSettings={false}>
      <DateLine />
      <PageTitle icon={<DocIcon size={24} />}>Materi</PageTitle>

      <label className="search">
        <SearchIcon size={20} />
        <input
          type="search"
          placeholder="Cari materi atau mata kuliah"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      <div className="list-head">
        <span>Daftar materi</span>
        <label className="sort">
          <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)} aria-label="Urutkan">
            {SORT_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <ChevronDownIcon size={20} />
        </label>
      </div>

      {loading ? (
        <p className="empty">Memuat daftar materi...</p>
      ) : (
        <>
          <div className="materi-grid">
            {list.map((m) => (
              <Link key={m.id} href={`/materi/${m.id}`} className="card materi">
                <div className="ico tone-accent">
                  <FolderOpenIcon size={22} />
                </div>
                <div className="materi-foot">
                  <div>
                    <div className="t">
                      {m.title}
                      <br />
                      {m.dosen}
                    </div>
                    <div className="c">{m.count} Berkas</div>
                  </div>
                  <ChevronRightIcon size={22} />
                </div>
              </Link>
            ))}
          </div>
          {list.length === 0 && <p className="empty">Materi tidak ditemukan</p>}
        </>
      )}
    </AppShell>
  );
}
