"use client";

import { useCallback, useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import {
  ChevronDownIcon,
  ClockIcon,
  MegaphoneIcon,
  PinIcon,
  PlusIcon,
  PushPinIcon,
  SearchIcon,
  TrashIcon,
  UserOutlineIcon,
} from "../components/icons";
import { useSession } from "../components/Providers";
import { Chip, DateLine, PageTitle, Pill, StatCard, StatGrid } from "../components/ui";
import {
  CAT_COLOR,
  CATEGORIES,
  mapAnnouncementDto,
  sortNewest,
  type Announcement,
  type Category,
} from "../lib/announcements";
import { api } from "../lib/api-client";
import { relativeDayWib } from "../lib/dates";
import { cx, pad2 } from "../lib/utils";

const TABS = [
  { key: "all", label: "Semua" },
  { key: "unread", label: "Belum Dibaca" },
  { key: "pinned", label: "Disematkan" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

type AnnouncementForm = {
  title: string;
  body: string;
  cat: Category;
  important: boolean;
  whenText: string;
  place: string;
};

const EMPTY_FORM: AnnouncementForm = {
  title: "",
  body: "",
  cat: "Umum",
  important: false,
  whenText: "",
  place: "",
};

type AnnCardProps = {
  item: Announcement;
  open: boolean;
  canManage: boolean;
  onToggle: () => void;
  onPin: () => void;
  onUnread: () => void;
  onDelete: () => void;
};

function AnnCard({ item, open, canManage, onToggle, onPin, onUnread, onDelete }: AnnCardProps) {
  const tone = CAT_COLOR[item.cat];

  return (
    <article className={cx("card ann", open && "open")}>
      <button className="ann-head" onClick={onToggle} aria-expanded={open}>
        <span className={`ann-ico c-${tone}`}>
          <MegaphoneIcon size={26} />
        </span>
        <span className="ann-info">
          <span className="ann-title">
            {!item.read && <i className="udot" aria-label="Belum dibaca" />}
            {item.title}
          </span>
          <span className="ann-meta">
            <Chip small tone={tone}>
              {item.cat}
            </Chip>
            {item.important && (
              <Pill tone="bad" small>
                Penting
              </Pill>
            )}
            {item.pinned && <PushPinIcon size={16} aria-label="Disematkan" />}
            <span className="with-ico muted">
              <ClockIcon size={16} />
              {relativeDayWib(item.publishedAt)}
            </span>
          </span>
        </span>
        <ChevronDownIcon size={22} className="ann-chev" />
      </button>

      {open && (
        <div className="ann-detail">
          <p className="ann-body">{item.body}</p>
          <div className="ann-rows">
            <div>
              <UserOutlineIcon size={18} />
              {item.author}
            </div>
            {item.when && (
              <div>
                <ClockIcon size={18} />
                {item.when}
              </div>
            )}
            {item.place && (
              <div>
                <PinIcon size={18} />
                {item.place}
              </div>
            )}
          </div>
          <div className="ann-actions">
            {canManage && (
              <button type="button" className="btn btn-outline" onClick={onPin}>
                {item.pinned ? "Lepas sematan" : "Sematkan"}
              </button>
            )}
            <button type="button" className="btn btn-outline" onClick={onUnread}>
              Tandai belum dibaca
            </button>
            {canManage && (
              <button type="button" className="btn btn-outline" onClick={onDelete}>
                <TrashIcon size={16} />
                Hapus
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

/** Halaman 7: Pengumuman */
export default function PengumumanPage() {
  const { hasPermission } = useSession();
  const canManage = hasPermission("announcement.manage");

  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>("all");
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AnnouncementForm>(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadAnnouncements = useCallback(async () => {
    const res = await api.announcements.list();
    if (res.ok) setItems(res.data.map(mapAnnouncementDto));
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  useEffect(() => {
    if (!showForm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowForm(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showForm]);

  const patchLocal = (id: string, changes: Partial<Announcement>) =>
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  const toggleOpen = (item: Announcement) => {
    const nextId = openId === item.id ? null : item.id;
    setOpenId(nextId);
    if (nextId !== null && !item.read) {
      patchLocal(item.id, { read: true });
      void api.announcements.patch({ id: item.id, read: true });
    }
  };

  const handleTogglePin = async (item: Announcement) => {
    const nextPin = !item.pinned;
    patchLocal(item.id, { pinned: nextPin });
    const res = await api.announcements.patch({ id: item.id, isPinned: nextPin });
    if (!res.ok) patchLocal(item.id, { pinned: item.pinned });
  };

  const handleUnread = (item: Announcement) => {
    patchLocal(item.id, { read: false });
    setOpenId(null);
    void api.announcements.patch({ id: item.id, read: false });
  };

  const handleDelete = async (id: string) => {
    const res = await api.announcements.remove(id);
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      if (openId === id) setOpenId(null);
    }
  };

  const submit = async () => {
    if (!form.title.trim()) return;
    setBusy(true);
    setError("");
    const res = await api.announcements.create({
      title: form.title.trim(),
      body: form.body.trim() || "Tidak ada keterangan tambahan.",
      category: form.cat,
      priority: form.important ? "high" : "normal",
      isPinned: false,
      whenText: form.whenText.trim() || null,
      place: form.place.trim() || null,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Gagal menerbitkan pengumuman");
      return;
    }
    const created = mapAnnouncementDto(res.data);
    setItems((prev) => [created, ...prev]);
    setForm(EMPTY_FORM);
    setShowForm(false);
    setTab("all");
    setCategory("all");
    setOpenId(created.id);
  };

  const term = query.trim().toLowerCase();
  const filtered = items
    .filter((a) => (tab === "unread" ? !a.read : tab === "pinned" ? a.pinned : true))
    .filter((a) => category === "all" || a.cat === category)
    .filter((a) => !term || a.title.toLowerCase().includes(term) || a.body.toLowerCase().includes(term))
    .sort(sortNewest);

  const pinned = filtered.filter((a) => a.pinned);
  const others = filtered.filter((a) => !a.pinned);

  const unreadCount = items.filter((a) => !a.read).length;
  const pinnedCount = items.filter((a) => a.pinned).length;

  const renderCard = (item: Announcement) => (
    <AnnCard
      key={item.id}
      item={item}
      open={openId === item.id}
      canManage={canManage}
      onToggle={() => toggleOpen(item)}
      onPin={() => void handleTogglePin(item)}
      onUnread={() => handleUnread(item)}
      onDelete={() => void handleDelete(item.id)}
    />
  );

  return (
    <AppShell>
      <DateLine />

      <div className="page-bar">
        <PageTitle icon={<MegaphoneIcon size={24} />}>Pengumuman</PageTitle>
        {canManage && (
          <button type="button" className="btn btn-solid btn-add" onClick={() => setShowForm(true)}>
            <PlusIcon size={18} />
            <span>Buat</span>
          </button>
        )}
      </div>

      {/* Ringkasan */}
      <StatGrid cols={3}>
        <StatCard label="Total" value={pad2(items.length)} />
        <StatCard label="Belum Dibaca" accessory={<i className="dot bad" />} value={pad2(unreadCount)} />
        <StatCard label="Disematkan" accessory={<i className="dot ok" />} value={pad2(pinnedCount)} />
      </StatGrid>

      {/* Pencarian + filter */}
      <div className="search">
        <SearchIcon size={22} />
        <input
          placeholder="Cari pengumuman"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Cari pengumuman"
        />
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={cx("tab", tab === t.key && "on")} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="cat-row" role="group" aria-label="Kategori">
        <button className={cx("cat", category === "all" && "on")} onClick={() => setCategory("all")}>
          Semua kategori
        </button>
        {CATEGORIES.map((c) => (
          <button key={c} className={cx("cat", category === c && "on")} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="empty">Memuat pengumuman...</p>
      ) : (
        <>
          {pinned.length > 0 && (
            <>
              <div className="group-head">
                <span>Disematkan</span>
                <span className="count">{pinned.length} Pengumuman</span>
              </div>
              <div className="ann-grid">{pinned.map(renderCard)}</div>
            </>
          )}
          {others.length > 0 && (
            <>
              <div className="group-head">
                <span>Terbaru</span>
                <span className="count">{others.length} Pengumuman</span>
              </div>
              <div className="ann-grid">{others.map(renderCard)}</div>
            </>
          )}
          {filtered.length === 0 && <p className="empty">Tidak ada pengumuman yang cocok</p>}
        </>
      )}

      {/* Form buat pengumuman */}
      {showForm && (
        <div className="modal-bg" onClick={() => setShowForm(false)}>
          <div
            className="modal ann-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Buat pengumuman"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Buat pengumuman</h3>
            {error && <p className="field-error" role="alert">{error}</p>}
            <input
              className="ann-input"
              placeholder="Judul pengumuman"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              aria-label="Judul"
            />
            <select
              className="ann-input"
              value={form.cat}
              onChange={(e) => setForm({ ...form, cat: e.target.value as Category })}
              aria-label="Kategori"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <textarea
              className="ann-input"
              rows={4}
              placeholder="Isi pengumuman"
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              aria-label="Isi pengumuman"
            />
            <input
              className="ann-input"
              placeholder="Waktu pelaksanaan (opsional)"
              value={form.whenText}
              onChange={(e) => setForm({ ...form, whenText: e.target.value })}
              aria-label="Waktu pelaksanaan"
            />
            <input
              className="ann-input"
              placeholder="Lokasi (opsional)"
              value={form.place}
              onChange={(e) => setForm({ ...form, place: e.target.value })}
              aria-label="Lokasi"
            />
            <label className="ann-check">
              <input
                type="checkbox"
                checked={form.important}
                onChange={(e) => setForm({ ...form, important: e.target.checked })}
              />
              Tandai sebagai penting
            </label>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>
                Batal
              </button>
              <button
                type="button"
                className="btn btn-solid"
                onClick={submit}
                disabled={busy || !form.title.trim()}
              >
                {busy ? "Menerbitkan..." : "Terbitkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
