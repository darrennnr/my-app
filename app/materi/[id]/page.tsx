"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import AppShell from "../../components/AppShell";
import {
  DocIcon,
  DownloadIcon,
  FileArchiveIcon,
  FileImageIcon,
  FilePdfIcon,
  FolderOpenIcon,
  GridIcon,
  ListIcon,
  SearchIcon,
  TrashIcon,
  UploadIcon,
} from "../../components/icons";
import { useSession } from "../../components/Providers";
import { Chip, DateLine, PageTitle } from "../../components/ui";
import { api, type MaterialFileDto, type MaterialFolderDetailDto } from "../../lib/api-client";
import { formatIndoShortDateWib } from "../../lib/dates";
import { cx } from "../../lib/utils";

type FileKind = "folder" | "pdf" | "doc" | "img" | "zip";
type ViewMode = "list" | "grid";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const KIND_LABEL: Record<FileKind, string> = {
  folder: "Folder",
  pdf: "PDF",
  doc: "Dokumen",
  img: "Gambar",
  zip: "Arsip",
};

function detectKind(fileName: string): FileKind {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) return "pdf";
  if (/\.(png|jpe?g|gif|webp)$/.test(lower)) return "img";
  if (/\.(zip|rar|7z|tar|gz)$/.test(lower)) return "zip";
  return "doc";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function KindIcon({ kind, size = 22 }: { kind: FileKind; size?: number }) {
  if (kind === "folder") return <FolderOpenIcon size={size} />;
  if (kind === "pdf") return <FilePdfIcon size={size} />;
  if (kind === "img") return <FileImageIcon size={size} />;
  if (kind === "zip") return <FileArchiveIcon size={size} />;
  return <DocIcon size={size} />;
}

/** Halaman detail folder materi (file manager) */
export default function MateriFolderPage() {
  const params = useParams<{ id: string }>();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { hasPermission } = useSession();
  const canManage = hasPermission("material.manage");

  const [folder, setFolder] = useState<MaterialFolderDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<ViewMode>("list");

  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileKind, setFileKind] = useState<FileKind>("pdf");
  const [fileSize, setFileSize] = useState("");
  const [category, setCategory] = useState("");
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadFolder = useCallback(async () => {
    if (!rawId) return;
    const res = await api.materials.getFolder(rawId);
    if (res.ok) setFolder(res.data);
    else setFolder(null);
    setLoading(false);
  }, [rawId]);

  useEffect(() => {
    void loadFolder();
  }, [loadFolder]);

  useEffect(() => {
    if (!showUpload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowUpload(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showUpload]);

  const list = useMemo(() => {
    if (!folder) return [];
    const term = query.trim().toLowerCase();
    return folder.materials.filter(
      (item) =>
        item.title.toLowerCase().includes(term) ||
        (item.fileName || "").toLowerCase().includes(term)
    );
  }, [folder, query]);

  const onFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setFileName(file.name);
    if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ""));
    setFileKind(detectKind(file.name));
    setFileSize(formatBytes(file.size));

    if (file.size <= MAX_UPLOAD_BYTES) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") setFileContent(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setFileContent(null);
      setFileName("");
      setFileSize("");
      setError("Berkas melebihi 5 MB. Pilih berkas yang lebih kecil agar isi asli dapat disimpan.");
    }
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!folder || !title.trim()) return;
    if (!fileContent || !fileName) {
      setError("Pilih berkas asli yang akan diunggah terlebih dahulu.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await api.materials.addFile(folder.id, {
      title: title.trim(),
      fileName,
      fileKind,
      fileSize: fileSize || null,
      category: category.trim() || null,
      fileContent,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Gagal mengunggah berkas");
      return;
    }
    setShowUpload(false);
    setTitle("");
    setFileName("");
    setFileContent(null);
    await loadFolder();
  };

  const handleDeleteFile = async (item: MaterialFileDto) => {
    if (!folder) return;
    const res = await api.materials.removeFile(folder.id, item.id);
    if (res.ok) await loadFolder();
  };

  const downloadFile = (fileId: string) => {
    window.location.href = `/api/materials/file/${encodeURIComponent(fileId)}/download`;
  };

  if (loading) {
    return (
      <AppShell showSettings={false}>
        <DateLine />
        <p className="empty">Memuat folder materi...</p>
      </AppShell>
    );
  }

  if (!folder) {
    return (
      <AppShell showSettings={false}>
        <div className="state-page">
          <div className="state-code" aria-hidden>
            404
          </div>
          <h2>Folder tidak ditemukan</h2>
          <p>Folder materi ini mungkin sudah dihapus. Kembali ke daftar materi untuk memilih folder lain.</p>
          <div className="act-row">
            <Link href="/materi" className="btn btn-solid">
              Ke daftar materi
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell showSettings={false}>
      <DateLine />

      <div className="crumb">
        <Link href="/materi">Materi</Link>
        <span aria-hidden>/</span>
        <span className="cur">{folder.title}</span>
      </div>

      <PageTitle icon={<FolderOpenIcon size={24} />}>{folder.title}</PageTitle>

      <div className="card folder-head">
        <div className="ico">
          <FolderOpenIcon size={28} />
        </div>
        <div className="meta">
          <p>{folder.dosen}</p>
          <div className="meta-chips">
            <Chip small>{folder.materials.length} Berkas</Chip>
            <Chip small tone="blue">
              {folder.semester}
            </Chip>
            {folder.course && (
              <Chip small tone="green">
                {folder.course.code}
              </Chip>
            )}
          </div>
        </div>
        {canManage && (
          <div className="act-row">
            <button type="button" className="btn btn-solid" onClick={() => setShowUpload(true)}>
              <UploadIcon size={18} />
              Unggah Berkas
            </button>
          </div>
        )}
      </div>

      <div className="fm-toolbar">
        <label className="search">
          <SearchIcon size={20} />
          <input
            type="search"
            placeholder="Cari berkas di folder ini"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <div className="seg" role="group" aria-label="Tampilan daftar berkas">
          <button
            type="button"
            className={cx(view === "list" && "on")}
            aria-pressed={view === "list"}
            aria-label="Tampilan daftar"
            onClick={() => setView("list")}
          >
            <ListIcon size={20} />
          </button>
          <button
            type="button"
            className={cx(view === "grid" && "on")}
            aria-pressed={view === "grid"}
            aria-label="Tampilan kisi"
            onClick={() => setView("grid")}
          >
            <GridIcon size={20} />
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="empty">Belum ada berkas di folder ini</p>
      ) : view === "list" ? (
        <div className="card fm-card">
          {list.map((item) => (
            <div className="fm-row" key={item.id}>
              <div className={`fm-ico ${item.fileKind}`}>
                <KindIcon kind={item.fileKind} />
              </div>
              <div className="nm">
                <div className="t">{item.title}</div>
                <div className="sub">
                  {KIND_LABEL[item.fileKind]} · {item.fileSize || "—"} · Diunggah {formatIndoShortDateWib(item.createdAt)}
                </div>
              </div>
              {item.hasContent ? (
                <button
                  type="button"
                  className="btn-ghost"
                  aria-label={`Unduh ${item.title}`}
                  onClick={() => downloadFile(item.id)}
                >
                  <DownloadIcon size={18} />
                </button>
              ) : (
                <span className="muted" style={{ fontSize: "var(--fs-xs)" }}>
                  Belum tersedia
                </span>
              )}
              {canManage && (
                <button
                  type="button"
                  className="btn-ghost danger"
                  aria-label={`Hapus ${item.title}`}
                  onClick={() => handleDeleteFile(item)}
                >
                  <TrashIcon size={18} />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="fm-grid">
          {list.map((item) => (
            <button
              type="button"
              className="card fm-tile"
              key={item.id}
              onClick={() => item.hasContent && downloadFile(item.id)}
              disabled={!item.hasContent}
              title={item.hasContent ? "Unduh berkas" : "Berkas asli belum tersedia"}
              style={{ textAlign: "left" }}
            >
              <div className={`fm-ico ${item.fileKind}`}>
                <KindIcon kind={item.fileKind} size={24} />
              </div>
              <div>
                <div className="t">{item.title}</div>
                <div className="s">
                  {KIND_LABEL[item.fileKind]} · {item.fileSize || "—"}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {showUpload && (
        <div className="modal-bg" onClick={() => setShowUpload(false)}>
          <form
            className="modal ann-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Unggah berkas materi"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleUpload}
          >
            <h3>Unggah berkas materi</h3>
            {error && <p className="field-error" role="alert">{error}</p>}
            <div className="form-field">
              <label htmlFor="mat-file">Pilih berkas asli (wajib, maks 5 MB)</label>
              <input id="mat-file" type="file" className="input" onChange={onFilePick} />
            </div>
            <div className="form-field">
              <label htmlFor="mat-title">Judul berkas</label>
              <input
                id="mat-title"
                className="input"
                required
                placeholder="Contoh: Slide Pertemuan 3"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="mat-fname">Nama berkas</label>
              <input
                id="mat-fname"
                className="input"
                placeholder="Contoh: Slide_Pertemuan_3.pdf"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
              />
            </div>
            <div className="form-grid two">
              <div className="form-field">
                <label htmlFor="mat-kind">Jenis</label>
                <select
                  id="mat-kind"
                  className="input"
                  value={fileKind}
                  onChange={(e) => setFileKind(e.target.value as FileKind)}
                >
                  <option value="pdf">PDF</option>
                  <option value="doc">Dokumen</option>
                  <option value="img">Gambar</option>
                  <option value="zip">Arsip</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="mat-cat">Kategori</label>
                <input
                  id="mat-cat"
                  className="input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setShowUpload(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-solid" disabled={busy || !title.trim() || !fileContent}>
                {busy ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
