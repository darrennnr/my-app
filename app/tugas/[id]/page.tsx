"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import AppShell from "../../components/AppShell";
import {
  ArrowLeftIcon,
  CapIcon,
  CheckIcon,
  ClockIcon,
  DownloadIcon,
  FilePdfIcon,
  TasksIcon,
} from "../../components/icons";
import { useClassInfo } from "../../components/Providers";
import { Chip, DateLine, PageTitle, SectionTitle, StatusPill } from "../../components/ui";
import { api, type TaskDto } from "../../lib/api-client";
import { daysDiffWib, formatIndoDateWib, formatIndoFullDateTimeWib } from "../../lib/dates";
import { cx } from "../../lib/utils";

/** Halaman detail tugas (window) */
export default function TugasDetailPage() {
  const params = useParams<{ id: string }>();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { classInfo } = useClassInfo();
  const [task, setTask] = useState<TaskDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadTask = useCallback(async () => {
    if (!rawId) return;
    const res = await api.tasks.get(rawId);
    if (res.ok) {
      setTask(res.data);
    } else {
      setTask(null);
    }
    setLoading(false);
  }, [rawId]);

  useEffect(() => {
    void loadTask();
  }, [loadTask]);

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
    ? "Sudah selesai"
    : diffDays > 0
      ? `Sisa ${diffDays} hari lagi`
      : diffDays === 0
        ? "Tenggat hari ini"
        : `Terlambat ${Math.abs(diffDays)} hari`;

  const courseName = task.course?.name ?? "Umum";
  const dosenName = task.dosen || task.course?.lecturer || "—";
  const sksLabel = task.course ? `${task.course.sks} SKS` : null;
  const attachmentUrl = `/api/tasks/${encodeURIComponent(task.id)}/attachment`;
  const isPdf =
    task.fileMime === "application/pdf" || /\.pdf$/i.test(task.fileName ?? "");
  const isImage = Boolean(task.fileMime?.startsWith("image/"));

  const handleMarkDone = async () => {
    setError("");
    setBusy(true);
    const res = await api.tasks.submit(task.id, { status: "done" });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Gagal menandai tugas selesai");
      return;
    }
    await loadTask();
  };

  const downloadAttachment = () => {
    window.location.href = attachmentUrl;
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
                  {sksLabel && <Chip small>{sksLabel}</Chip>}
                  {classInfo && (
                    <>
                      <Chip small tone="blue">
                        {classInfo.semester}
                      </Chip>
                      <Chip small tone="peach">
                        {classInfo.name}
                      </Chip>
                    </>
                  )}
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
                  <span className="v">{task.type || "—"}</span>
                </div>
                <div className="info-row">
                  <span className="k">Dibuka</span>
                  <span className="v">{openedLabel}</span>
                </div>
                <div className="info-row">
                  <span className="k">
                    <ClockIcon size={16} />
                    Tenggat
                  </span>
                  <span className="v">{deadline}</span>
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
              {!isDone && (
                <button type="button" className="btn btn-solid" disabled={busy} onClick={handleMarkDone}>
                  <CheckIcon size={18} />
                  {busy ? "Menyimpan..." : "Tandai Selesai"}
                </button>
              )}
              {task.hasAttachment && (
                <button type="button" className="btn btn-outline" onClick={downloadAttachment}>
                  <DownloadIcon size={18} />
                  Unduh Lampiran
                </button>
              )}
            </div>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
          </div>

          {/* Kolom kanan */}
          <div className="win-col">
            <div>
              <SectionTitle>Lampiran</SectionTitle>
              {task.hasAttachment ? (
                <div className="pdf">
                  <div className="pdf-bar">
                    <FilePdfIcon size={20} />
                    <span className="fname">{task.fileName || "Lampiran"}</span>
                    <span className="sz">{isPdf ? "PDF" : isImage ? "Gambar" : "Berkas"}</span>
                    <button type="button" className="btn-ghost" aria-label="Unduh lampiran" onClick={downloadAttachment}>
                      <DownloadIcon size={18} />
                    </button>
                  </div>

                  {isPdf ? (
                    <iframe
                      src={`${attachmentUrl}?inline=1`}
                      title={`Lampiran ${task.fileName ?? task.title}`}
                      style={{ width: "100%", height: 420, border: 0, display: "block" }}
                    />
                  ) : isImage ? (
                    <div className="pdf-canvas">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`${attachmentUrl}?inline=1`}
                        alt={`Lampiran ${task.fileName ?? task.title}`}
                        style={{ maxWidth: "100%", borderRadius: "var(--r-md)" }}
                      />
                    </div>
                  ) : (
                    <div className="pdf-canvas">
                      <p className="empty">
                        Pratinjau tidak tersedia untuk jenis berkas ini. Unduh lampiran untuk membukanya.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="empty">Belum ada lampiran untuk tugas ini.</p>
              )}
            </div>

            <div>
              <SectionTitle>Status tugas</SectionTitle>
              <div className="soft">
                <div className="info-row">
                  <span className="k">Status</span>
                  <span className="v">{isDone ? "Selesai" : "Belum selesai"}</span>
                </div>
                <div className="info-row">
                  <span className="k">Terakhir diubah</span>
                  <span className="v">{isDone && task.mySubmittedAt ? formatIndoFullDateTimeWib(task.mySubmittedAt) : "—"}</span>
                </div>
              </div>
              <p className="muted" style={{ marginTop: "var(--sp-3)", fontSize: "var(--fs-md)" }}>
                {isDone
                  ? "Tugas ini sudah kamu tandai selesai."
                  : "Tandai tugas ini selesai setelah kamu mengerjakannya."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
