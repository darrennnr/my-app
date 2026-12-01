"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import AppShell from "../../components/AppShell";
import {
  ArrowLeftIcon,
  CapIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  DownloadIcon,
  FilePdfIcon,
  TasksIcon,
  UploadIcon,
} from "../../components/icons";
import { Chip, DateLine, PageTitle, SectionTitle, StatusPill } from "../../components/ui";
import { api, type TaskDto } from "../../lib/api-client";
import { CLASS_NAME, SEMESTER } from "../../lib/data";
import { daysDiffWib, formatIndoDateWib, formatIndoFullDateTimeWib } from "../../lib/dates";
import { cx } from "../../lib/utils";

const PAPER_LINES = [100, 93, 97, 74, 100, 89, 96, 61, 100, 85, 92, 68];
const TOTAL_PAGES = 3;

/** Halaman detail tugas (window) */
export default function TugasDetailPage() {
  const params = useParams<{ id: string }>();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [task, setTask] = useState<TaskDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showSubmit, setShowSubmit] = useState(false);
  const [fileName, setFileName] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadTask = useCallback(async () => {
    if (!rawId) return;
    const res = await api.tasks.get(rawId);
    if (res.ok) {
      setTask(res.data);
      setFileName(res.data.myFileName || "");
      setNote(res.data.myNote || "");
    } else {
      setTask(null);
    }
    setLoading(false);
  }, [rawId]);

  useEffect(() => {
    void loadTask();
  }, [loadTask]);

  useEffect(() => {
    if (!showSubmit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowSubmit(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showSubmit]);

  if (loading) {
    return (
      <AppShell>
        <DateLine />
        <p className="empty">Memuat detail tugas...</p>
      </AppShell>
    );
  }

  if (!task) {
    return (
      <AppShell>
        <div className="state-page">
          <div className="state-code" aria-hidden>
            404
          </div>
          <h2>Tugas tidak ditemukan</h2>
          <p>Tugas ini mungkin sudah dihapus. Kembali ke daftar tugas untuk memilih tugas lain.</p>
          <div className="act-row">
            <Link href="/tugas" className="btn btn-solid">
              Ke daftar tugas
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const isDone = task.myStatus === "done";
  const deadline = formatIndoFullDateTimeWib(task.dueAt);
  const openedLabel = task.openedAt ? formatIndoDateWib(task.openedAt) : "—";
  const diffDays = daysDiffWib(new Date(task.dueAt));
  const dueText = isDone
    ? "Sudah dikumpulkan"
    : diffDays > 0
      ? `Sisa ${diffDays} hari lagi`
      : diffDays === 0
        ? "Tenggat hari ini"
        : `Terlambat ${Math.abs(diffDays)} hari`;

  const courseName = task.course?.name ?? "Umum";
  const dosenName = task.dosen || task.course?.lecturer || "—";
  const sksLabel = `${task.course?.sks ?? 3} SKS`;

  const onSelectFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFileName(f.name);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await api.tasks.submit(task.id, {
      status: "done",
      fileName: fileName.trim() || "Tugas_Dikumpulkan.pdf",
      note: note.trim() || null,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Gagal mengumpulkan tugas");
      return;
    }
    setShowSubmit(false);
    await loadTask();
  };

  const handleUndoSubmit = async () => {
    setBusy(true);
    await api.tasks.submit(task.id, { status: "pending" });
    setBusy(false);
    await loadTask();
  };

  const downloadAttachment = () => {
    window.location.href = `/api/tasks/${encodeURIComponent(task.id)}/attachment`;
  };

  return (
    <AppShell>
      <DateLine />

      <div className="page-head">
        <Link href="/tugas" className="icon-back" aria-label="Kembali ke daftar tugas">
          <ArrowLeftIcon size={22} />
        </Link>
        <PageTitle icon={<TasksIcon size={24} />}>Detail tugas</PageTitle>
      </div>

      <div className="card win">
        <div className="win-bar">
          <div className="win-dots" aria-hidden>
            <i />
            <i />
            <i />
          </div>
          <span className="win-title">Tugas — {task.title}</span>
          <StatusPill status={isDone ? "ok" : "bad"} small />
        </div>

        <div className="win-body">
          {/* Kolom kiri */}
          <div className="win-col">
            <div className="cp">
              <div className="ico">
                <CapIcon size={30} />
              </div>
              <div>
                <div className="name">{courseName}</div>
                <div className="sub">{dosenName}</div>
                <div className="chips">
                  <Chip small>{sksLabel}</Chip>
                  <Chip small tone="blue">
                    {SEMESTER}
                  </Chip>
                  <Chip small tone="peach">
                    {CLASS_NAME}
                  </Chip>
                </div>
              </div>
            </div>

            {task.description && (
              <div>
                <SectionTitle>Deskripsi</SectionTitle>
                <p style={{ fontSize: "var(--fs-md)", color: "var(--ink-2)", lineHeight: 1.6 }}>
                  {task.description}
                </p>
              </div>
            )}

            <div>
              <SectionTitle>Informasi tugas</SectionTitle>
              <div className="soft">
                <div className="info-row">
                  <span className="k">Tipe</span>
                  <span className="v">Individu</span>
                </div>
                <div className="info-row">
                  <span className="k">Dibuka</span>
                  <span className="v">{openedLabel}</span>
                </div>
                <div className="info-row">
                  <span className="k">
                    <ClockIcon size={16} />
                    Batas pengumpulan
                  </span>
                  <span className="v">{deadline}</span>
                </div>
                <div className="info-row">
                  <span className="k">Format berkas</span>
                  <span className="v">PDF (maks. 10 MB)</span>
                </div>
                <div className="info-row">
                  <span className="k">Pengumpulan</span>
                  <span className="v">Melalui halaman ini</span>
                </div>
              </div>
            </div>

            <div className={cx("due", isDone && "done")}>
              <div className="ico">{isDone ? <CheckIcon size={22} /> : <ClockIcon size={22} />}</div>
              <div>
                <div className="t">{dueText}</div>
                <div className="m">{deadline}</div>
              </div>
            </div>

            <div className="act-row">
              {!isDone ? (
                <button type="button" className="btn btn-solid" onClick={() => setShowSubmit(true)}>
                  <UploadIcon size={18} />
                  Kumpulkan Tugas
                </button>
              ) : (
                <button type="button" className="btn btn-outline" disabled={busy} onClick={handleUndoSubmit}>
                  Batalkan Pengumpulan
                </button>
              )}
              <button type="button" className="btn btn-outline" onClick={downloadAttachment}>
                <DownloadIcon size={18} />
                Unduh Lampiran
              </button>
            </div>
          </div>

          {/* Kolom kanan */}
          <div className="win-col">
            <div>
              <SectionTitle>Lampiran</SectionTitle>
              <div className="pdf">
                <div className="pdf-bar">
                  <FilePdfIcon size={20} />
                  <span className="fname">{task.fileName || "Lampiran.pdf"}</span>
                  <span className="sz">PDF</span>
                  <button type="button" className="btn-ghost" aria-label="Unduh lampiran" onClick={downloadAttachment}>
                    <DownloadIcon size={18} />
                  </button>
                </div>

                <div className="pdf-canvas">
                  <div className="paper">
                    <div style={{ fontSize: "var(--fs-xs)", fontWeight: 600, color: "var(--ink)", marginBottom: 6 }}>
                      {page === 1
                        ? task.title
                        : page === 2
                          ? `Petunjuk: ${courseName}`
                          : `Format Pengumpulan · Halaman ${page}`}
                    </div>
                    <div className="ln h" style={{ width: `${page === 1 ? 68 : page === 2 ? 82 : 54}%` }} />
                    <div className="ln" style={{ width: `${page === 2 ? 60 : 38}%` }} />
                    <div className="gap" />
                    {PAPER_LINES.map((width, i) => (
                      <div key={i} className="ln" style={{ width: `${((width + page * 7) % 40) + 58}%` }} />
                    ))}
                  </div>
                </div>

                <div className="pdf-foot">
                  <button
                    type="button"
                    className="btn-ghost"
                    aria-label="Halaman sebelumnya"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeftIcon size={18} />
                  </button>
                  <span>
                    Halaman {page} dari {TOTAL_PAGES}
                  </span>
                  <button
                    type="button"
                    className="btn-ghost"
                    aria-label="Halaman berikutnya"
                    disabled={page >= TOTAL_PAGES}
                    onClick={() => setPage((p) => Math.min(TOTAL_PAGES, p + 1))}
                  >
                    <ChevronRightIcon size={18} />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <SectionTitle>Riwayat pengumpulan</SectionTitle>
              <div className="soft">
                <div className="info-row">
                  <span className="k">Status</span>
                  <span className="v">{isDone ? "Sudah dikumpulkan" : "Belum dikumpulkan"}</span>
                </div>
                <div className="info-row">
                  <span className="k">Berkas</span>
                  <span className="v">{isDone ? task.myFileName || "Tugas_Dikumpulkan.pdf" : "—"}</span>
                </div>
                <div className="info-row">
                  <span className="k">Terakhir diubah</span>
                  <span className="v">{isDone && task.mySubmittedAt ? formatIndoFullDateTimeWib(task.mySubmittedAt) : "—"}</span>
                </div>
              </div>
              <p className="muted" style={{ marginTop: "var(--sp-3)", fontSize: "var(--fs-md)" }}>
                {isDone
                  ? task.myNote || "Berkasmu sudah tercatat di sistem untuk tugas ini."
                  : "Belum ada berkas yang kamu kumpulkan untuk tugas ini."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {showSubmit && (
        <div className="modal-bg" onClick={() => setShowSubmit(false)}>
          <form
            className="modal ann-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Kumpulkan tugas"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <h3>Kumpulkan tugas</h3>
            {error && <p className="field-error" role="alert">{error}</p>}
            <div className="form-field">
              <label htmlFor="sub-file">Pilih berkas (PDF / dokumen)</label>
              <input id="sub-file" type="file" className="input" onChange={onSelectFile} />
            </div>
            <div className="form-field">
              <label htmlFor="sub-name">Nama berkas</label>
              <input
                id="sub-name"
                className="input"
                placeholder="Contoh: Jawaban_Matriks_NRP.pdf"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="sub-note">Catatan (opsional)</label>
              <textarea
                id="sub-note"
                className="ann-input"
                rows={3}
                placeholder="Catatan tambahan untuk dosen / PJ"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setShowSubmit(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-solid" disabled={busy}>
                {busy ? "Mengirim..." : "Kirim Tugas"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
