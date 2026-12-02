"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import AppShell from "../components/AppShell";
import {
  CalendarIcon,
  ClockIcon,
  EditIcon,
  FolderOpenIcon,
  ManageIcon,
  PlusIcon,
  SearchIcon,
  TasksIcon,
  TrashIcon,
} from "../components/icons";
import { useClassInfo, useSession } from "../components/Providers";
import { Chip, DateLine, PageTitle } from "../components/ui";
import {
  api,
  type CourseDto,
  type MaterialFolderDto,
  type TaskDto,
} from "../lib/api-client";
import type { CategoryTone } from "../lib/data";
import { formatIndoDayDateWib } from "../lib/dates";
import {
  DAYS,
  MAX_END,
  START_HOUR,
  formatDbTime,
  formatRange,
  formatTime,
  mapScheduleDto,
  parseClock,
  type ScheduleEvent,
} from "../lib/schedule";
import { cx } from "../lib/utils";
import AdminManagement from "./AdminManagement";

type Kind = "schedule" | "tasks" | "materi";

const NOUN: Record<Kind, string> = { schedule: "jadwal", tasks: "tugas", materi: "materi" };

const TONES: { value: CategoryTone; label: string }[] = [
  { value: "blue", label: "Biru" },
  { value: "peach", label: "Oranye" },
  { value: "pink", label: "Merah muda" },
  { value: "green", label: "Hijau" },
];

type Errors<T> = Partial<Record<keyof T, string>>;

function useEscape(onClose: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
}

function useDraft<T extends Record<string, string>>(initial: T) {
  const [draft, setDraft] = useState<T>(initial);
  const field = (key: keyof T & string, error?: string) => ({
    id: `mg-${key}`,
    value: draft[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setDraft((prev) => ({ ...prev, [key]: e.target.value }) as T),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `mg-${key}-err` : undefined,
  });
  return [draft, field, setDraft] as const;
}

function Field({
  name,
  label,
  error,
  hint,
  wide,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cx("form-field", wide && "wide")}>
      <label htmlFor={`mg-${name}`}>{label}</label>
      {children}
      {error ? (
        <p className="field-error" id={`mg-${name}-err`} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field-hint">{hint}</p>
      ) : null}
    </div>
  );
}

function FormModal({
  title,
  submitLabel,
  busy,
  serverError,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  submitLabel: string;
  busy?: boolean;
  serverError?: string;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  children: ReactNode;
}) {
  useEscape(onClose);
  return (
    <div className="modal-bg" onClick={onClose}>
      <form
        className="modal ann-modal mg-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        onSubmit={onSubmit}
        noValidate
      >
        <h3>{title}</h3>
        {serverError && (
          <p className="field-error" role="alert">
            {serverError}
          </p>
        )}
        <div className="form-grid two">{children}</div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="btn btn-solid" disabled={busy}>
            {busy ? "Menyimpan..." : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

function ConfirmModal({
  title,
  text,
  label,
  danger,
  onCancel,
  onConfirm,
}: {
  title: string;
  text: string;
  label: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEscape(onCancel);
  return (
    <div className="modal-bg" onClick={onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <h3>{title}</h3>
        <p className="modal-text">{text}</p>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onCancel} autoFocus>
            Batal
          </button>
          <button className={cx("btn", danger ? "btn-danger" : "btn-solid")} onClick={onConfirm}>
            {label}
          </button>
        </div>
      </div>
    </div>
  );
}

type RowProps = {
  icon: ReactNode;
  iconClass: string;
  title: string;
  meta: string;
  tags?: ReactNode;
  onEdit: () => void;
  onDelete: () => void;
};

function Row({ icon, iconClass, title, meta, tags, onEdit, onDelete }: RowProps) {
  return (
    <article className="card mg-row">
      <span className={`mg-ico ${iconClass}`}>{icon}</span>
      <div className="mg-info">
        <div className="mg-title">{title}</div>
        <div className="mg-meta">{meta}</div>
        {tags && <div className="mg-tags">{tags}</div>}
      </div>
      <div className="mg-actions">
        <button type="button" className="btn-ghost" aria-label={`Ubah ${title}`} title="Ubah" onClick={onEdit}>
          <EditIcon size={18} />
        </button>
        <button type="button" className="btn-ghost danger" aria-label={`Hapus ${title}`} title="Hapus" onClick={onDelete}>
          <TrashIcon size={18} />
        </button>
      </div>
    </article>
  );
}

/* ---------- Form Jadwal ---------- */
type ScheduleDraft = {
  title: string;
  courseId: string;
  day: string;
  mode: string;
  start: string;
  end: string;
  room: string;
  lecturer: string;
  tone: string;
};

const toInputTime = (t: number) => formatTime(t).replace(".", ":");
const fromInputTime = (v: string) => (v ? parseClock(v.replace(":", ".")) : NaN);

function ScheduleForm({
  item,
  events,
  courses,
  onClose,
  onDone,
}: {
  item: ScheduleEvent | null;
  events: ScheduleEvent[];
  courses: CourseDto[];
  onClose: () => void;
  onDone: (isEdit: boolean) => void;
}) {
  const [draft, field, setDraft] = useDraft<ScheduleDraft>({
    title: item?.name ?? "",
    courseId: item?.courseId ?? "",
    day: String(item?.day ?? 0),
    mode: item?.mode ?? "Luring",
    start: toInputTime(item?.start ?? 8),
    end: toInputTime(item?.end ?? 9 + 40 / 60),
    room: item?.room && item.room !== "—" ? item.room : "",
    lecturer: item?.lecturer && item.lecturer !== "—" ? item.lecturer : "",
    tone: item?.tone ?? "blue",
  });
  const [errors, setErrors] = useState<Errors<ScheduleDraft>>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const onCourseSelect = (courseId: string) => {
    const found = courses.find((c) => c.id === courseId);
    setDraft((prev) => ({
      ...prev,
      courseId,
      title: found ? found.name : prev.title,
      lecturer: found?.lecturer || prev.lecturer,
      tone: (found?.color as CategoryTone) || prev.tone,
    }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError("");
    const found: Errors<ScheduleDraft> = {};
    const day = Number(draft.day);
    const start = fromInputTime(draft.start);
    const end = fromInputTime(draft.end);

    if (!draft.title.trim()) found.title = "Nama mata kuliah wajib diisi";
    if (!draft.room.trim()) found.room = "Ruang wajib diisi";

    if (Number.isNaN(start)) found.start = "Jam mulai wajib diisi";
    else if (start < START_HOUR) found.start = `Paling awal ${formatTime(START_HOUR)}`;

    if (Number.isNaN(end)) found.end = "Jam selesai wajib diisi";
    else if (end > MAX_END) found.end = `Paling akhir ${formatTime(MAX_END)}`;
    else if (!Number.isNaN(start) && end <= start) found.end = "Jam selesai harus setelah jam mulai";

    if (!found.start && !found.end) {
      const clash = events.find(
        (o) => o.id !== item?.id && o.day === day && start < o.end - 1e-6 && end > o.start + 1e-6
      );
      if (clash) found.end = `Bentrok dengan ${clash.name} (${formatRange(clash.start, clash.end)})`;
    }

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    const payload = {
      title: draft.title.trim(),
      courseId: draft.courseId || null,
      dayOfWeek: day + 1,
      startTime: formatDbTime(start),
      endTime: formatDbTime(end),
      room: draft.room.trim(),
      lecturer: draft.lecturer.trim() || null,
      mode: draft.mode,
      color: draft.tone,
    };
    const res = item
      ? await api.schedule.update(item.id, payload)
      : await api.schedule.create(payload);
    setBusy(false);

    if (!res.ok) {
      setServerError(res.error);
      return;
    }
    onDone(Boolean(item));
  };

  return (
    <FormModal
      title={item ? "Ubah jadwal" : "Tambah jadwal"}
      submitLabel={item ? "Simpan" : "Tambah"}
      busy={busy}
      serverError={serverError}
      onClose={onClose}
      onSubmit={submit}
    >
      <Field name="courseId" label="Mata kuliah (dari katalog)" wide>
        <select
          id="mg-courseId"
          className="input"
          value={draft.courseId}
          onChange={(e) => onCourseSelect(e.target.value)}
        >
          <option value="">Pilih atau isi manual di bawah</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} · {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field name="title" label="Judul mata kuliah" error={errors.title} wide>
        <input className="input" placeholder="Contoh: Matematika" {...field("title", errors.title)} />
      </Field>
      <Field name="day" label="Hari">
        <select className="input" {...field("day")}>
          {DAYS.map((d, i) => (
            <option key={d} value={i}>
              {d}
            </option>
          ))}
        </select>
      </Field>
      <Field name="mode" label="Mode kuliah">
        <select className="input" {...field("mode")}>
          <option value="Luring">Luring</option>
          <option value="Daring">Daring</option>
        </select>
      </Field>
      <Field name="start" label="Jam mulai" error={errors.start}>
        <input className="input" type="time" step={300} {...field("start", errors.start)} />
      </Field>
      <Field name="end" label="Jam selesai" error={errors.end}>
        <input className="input" type="time" step={300} {...field("end", errors.end)} />
      </Field>
      <Field name="room" label="Ruang" error={errors.room}>
        <input className="input" placeholder="Contoh: SAW - 04.06" {...field("room", errors.room)} />
      </Field>
      <Field name="tone" label="Warna">
        <select className="input" {...field("tone")}>
          {TONES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>
      <Field name="lecturer" label="Dosen (opsional)" wide>
        <input className="input" placeholder="Nama dosen pengampu" {...field("lecturer")} />
      </Field>
    </FormModal>
  );
}

/* ---------- Form Tugas ---------- */
type TaskDraft = {
  title: string;
  courseId: string;
  dosen: string;
  type: string;
  dueAt: string;
  description: string;
  status: string;
};

const MAX_ATTACHMENT_BYTES = 1_500_000;

function formatAttachmentSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function toDateTimeLocalWib(iso?: string): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 3 * 86_400_000);
  if (Number.isNaN(d.getTime())) return "";
  const wibMs = d.getTime() + 7 * 60 * 60 * 1000;
  return new Date(wibMs).toISOString().slice(0, 16);
}

function TaskForm({
  item,
  courses,
  onClose,
  onDone,
}: {
  item: TaskDto | null;
  courses: CourseDto[];
  onClose: () => void;
  onDone: (isEdit: boolean) => void;
}) {
  const [draft, field, setDraft] = useDraft<TaskDraft>({
    title: item?.title ?? "",
    courseId: item?.courseId ?? "",
    dosen: item?.dosen ?? "",
    type: item?.type ?? "Individu",
    dueAt: toDateTimeLocalWib(item?.dueAt),
    description: item?.description ?? "",
    status: item?.status ?? "open",
  });
  const [attachment, setAttachment] = useState<{ content: string; name: string; mime: string; size: number } | null>(null);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState<Errors<TaskDraft>>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const onFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setServerError("");
    setFileError("");
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setAttachment(null);
      setFileError(`Berkas maksimal ${formatAttachmentSize(MAX_ATTACHMENT_BYTES)}.`);
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setAttachment({
        content: reader.result,
        name: file.name,
        mime: file.type || "application/octet-stream",
        size: file.size,
      });
    };
    reader.onerror = () => setFileError("Gagal membaca berkas.");
    reader.readAsDataURL(file);
  };

  const onCourseSelect = (courseId: string) => {
    const found = courses.find((c) => c.id === courseId);
    setDraft((prev) => ({
      ...prev,
      courseId,
      dosen: found?.lecturer || prev.dosen,
    }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError("");
    const found: Errors<TaskDraft> = {};
    if (!draft.title.trim()) found.title = "Judul tugas wajib diisi";
    if (!draft.dueAt.trim()) found.dueAt = "Tenggat waktu wajib diisi";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    const payload: Record<string, unknown> = {
      title: draft.title.trim(),
      courseId: draft.courseId || null,
      dosen: draft.dosen.trim() || null,
      type: draft.type,
      dueAt: draft.dueAt,
      description: draft.description.trim() || null,
      status: draft.status,
    };
    if (attachment) {
      payload.fileName = attachment.name;
      payload.fileMime = attachment.mime;
      payload.fileContent = attachment.content;
    }
    const res = item
      ? await api.tasks.update(item.id, payload)
      : await api.tasks.create(payload);
    setBusy(false);

    if (!res.ok) {
      setServerError(res.error);
      return;
    }
    onDone(Boolean(item));
  };

  return (
    <FormModal
      title={item ? "Ubah tugas" : "Tambah tugas"}
      submitLabel={item ? "Simpan" : "Tambah"}
      busy={busy}
      serverError={serverError}
      onClose={onClose}
      onSubmit={submit}
    >
      <Field name="title" label="Judul tugas" error={errors.title} wide>
        <input className="input" autoFocus placeholder="Contoh: Latihan 1 - 5 Modul Matriks" {...field("title", errors.title)} />
      </Field>
      <Field name="courseId" label="Mata kuliah">
        <select
          id="mg-courseId"
          className="input"
          value={draft.courseId}
          onChange={(e) => onCourseSelect(e.target.value)}
        >
          <option value="">Umum / Lainnya</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field name="dosen" label="Dosen">
        <input className="input" placeholder="Nama dosen" {...field("dosen")} />
      </Field>
      <Field name="dueAt" label="Batas pengumpulan (WIB)" error={errors.dueAt}>
        <input className="input" type="datetime-local" {...field("dueAt", errors.dueAt)} />
      </Field>
      <Field name="type" label="Tipe tugas">
        <select className="input" {...field("type")}>
          <option value="Individu">Individu</option>
          <option value="Kelompok">Kelompok</option>
        </select>
      </Field>
      <Field name="status" label="Status tugas">
        <select className="input" {...field("status")}>
          <option value="open">Dibuka</option>
          <option value="closed">Ditutup</option>
        </select>
      </Field>
      <Field
        name="attachment"
        label="Berkas lampiran asli"
        error={fileError}
        wide
        hint={
          item?.hasAttachment
            ? `Lampiran saat ini: ${item.fileName ?? "berkas"}. Pilih berkas baru hanya jika ingin menggantinya.`
            : `Opsional, maksimal ${formatAttachmentSize(MAX_ATTACHMENT_BYTES)}. Berkas disimpan di database.`
        }
      >
        <input id="mg-attachment" type="file" className="input" onChange={onFilePick} />
        {attachment && (
          <p className="field-hint">
            Dipilih: {attachment.name} ({formatAttachmentSize(attachment.size)})
          </p>
        )}
      </Field>
      <Field name="description" label="Deskripsi / instruksi" wide>
        <textarea className="ann-input" rows={3} {...field("description")} />
      </Field>
    </FormModal>
  );
}

/* ---------- Form Folder Materi ---------- */
type MateriDraft = { title: string; dosen: string; courseId: string; semester: string };

function MateriForm({
  item,
  courses,
  defaultSemester,
  onClose,
  onDone,
}: {
  item: MaterialFolderDto | null;
  courses: CourseDto[];
  defaultSemester: string;
  onClose: () => void;
  onDone: (isEdit: boolean) => void;
}) {
  const [draft, field, setDraft] = useDraft<MateriDraft>({
    title: item?.title ?? "",
    dosen: item?.dosen ?? "",
    courseId: item?.courseId ?? "",
    semester: item?.semester ?? defaultSemester,
  });
  const [errors, setErrors] = useState<Errors<MateriDraft>>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const onCourseSelect = (courseId: string) => {
    const found = courses.find((c) => c.id === courseId);
    setDraft((prev) => ({
      ...prev,
      courseId,
      dosen: found?.lecturer || prev.dosen,
    }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError("");
    const found: Errors<MateriDraft> = {};
    if (!draft.title.trim()) found.title = "Judul folder materi wajib diisi";
    if (!draft.dosen.trim()) found.dosen = "Nama dosen wajib diisi";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    const payload = {
      title: draft.title.trim(),
      dosen: draft.dosen.trim(),
      courseId: draft.courseId || null,
      semester: draft.semester.trim() || defaultSemester || undefined,
    };
    const res = item
      ? await api.materials.updateFolder(item.id, payload)
      : await api.materials.createFolder(payload);
    setBusy(false);

    if (!res.ok) {
      setServerError(res.error);
      return;
    }
    onDone(Boolean(item));
  };

  return (
    <FormModal
      title={item ? "Ubah folder materi" : "Tambah folder materi"}
      submitLabel={item ? "Simpan" : "Tambah"}
      busy={busy}
      serverError={serverError}
      onClose={onClose}
      onSubmit={submit}
    >
      <Field name="title" label="Judul folder materi" error={errors.title} wide>
        <input className="input" autoFocus placeholder="Contoh: Matematika - Pertemuan 3" {...field("title", errors.title)} />
      </Field>
      <Field name="courseId" label="Mata kuliah">
        <select
          id="mg-courseId"
          className="input"
          value={draft.courseId}
          onChange={(e) => onCourseSelect(e.target.value)}
        >
          <option value="">Umum / Lainnya</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field name="semester" label="Semester">
        <input className="input" {...field("semester")} />
      </Field>
      <Field name="dosen" label="Dosen" error={errors.dosen} wide>
        <input className="input" placeholder="Nama dosen" {...field("dosen", errors.dosen)} />
      </Field>
    </FormModal>
  );
}

/* ---------- Halaman ---------- */
type ConfirmState = { title: string; text: string; label: string; danger?: boolean; run: () => Promise<void> };

export default function KelolaPage() {
  const { loading: sessionLoading, hasPermission } = useSession();
  const { classInfo } = useClassInfo();

  const canSchedule = hasPermission("schedule.manage");
  const canTasks = hasPermission("task.manage");
  const canMateri = hasPermission("material.manage");
  const canAdmin = hasPermission(["user.manage", "agenda.manage"]);

  const availableTabs = useMemo(() => {
    const t: { key: Kind; label: string }[] = [];
    if (canSchedule) t.push({ key: "schedule", label: "Jadwal" });
    if (canTasks) t.push({ key: "tasks", label: "Tugas" });
    if (canMateri) t.push({ key: "materi", label: "Materi" });
    return t;
  }, [canSchedule, canTasks, canMateri]);

  const [tab, setTab] = useState<Kind>("schedule");
  const [schedule, setSchedule] = useState<ScheduleEvent[]>([]);
  const [tasks, setTasks] = useState<TaskDto[]>([]);
  const [materi, setMateri] = useState<MaterialFolderDto[]>([]);
  const [courses, setCourses] = useState<CourseDto[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<{ kind: Kind; id: string | null } | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (availableTabs.length > 0 && !availableTabs.some((t) => t.key === tab)) {
      setTab(availableTabs[0].key);
    }
  }, [availableTabs, tab]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const loadAll = useCallback(async () => {
    const [sRes, tRes, mRes, cRes] = await Promise.all([
      api.schedule.list(),
      api.tasks.list(),
      api.materials.list(),
      api.courses.list(),
    ]);
    if (sRes.ok) setSchedule(sRes.data.map(mapScheduleDto));
    if (tRes.ok) setTasks(tRes.data);
    if (mRes.ok) setMateri(mRes.data);
    if (cRes.ok) setCourses(cRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const closeEditor = () => setEditor(null);
  const done = (isEdit: boolean) => {
    setEditor(null);
    void loadAll();
    showToast(isEdit ? "Perubahan disimpan" : "Data ditambahkan");
  };

  const askDelete = (kind: Kind, id: string, label: string) =>
    setConfirm({
      title: "Hapus data?",
      text: `“${label}” akan dihapus dari database dan tidak bisa dikembalikan.`,
      label: "Hapus",
      danger: true,
      run: async () => {
        const res =
          kind === "schedule"
            ? await api.schedule.remove(id)
            : kind === "tasks"
              ? await api.tasks.remove(id)
              : await api.materials.removeFolder(id);
        if (!res.ok) {
          showToast(res.error || "Gagal menghapus data");
        } else {
          await loadAll();
          showToast("Data dihapus");
        }
      },
    });

  if (sessionLoading) {
    return (
      <AppShell>
        <DateLine />
        <PageTitle icon={<ManageIcon size={24} />}>Kelola data</PageTitle>
        <p className="empty">Memeriksa hak akses...</p>
      </AppShell>
    );
  }

  if (availableTabs.length === 0 && !canAdmin) {
    return (
      <AppShell>
        <DateLine />
        <div className="state-page">
          <div className="state-code" aria-hidden>
            403
          </div>
          <h2>Akses dibatasi</h2>
          <p>Halaman ini hanya tersedia untuk pengurus kelas atau administrator yang memiliki izin pengelolaan data.</p>
          <div className="act-row">
            <Link href="/dashboard" className="btn btn-solid">
              Ke beranda
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const term = query.trim().toLowerCase();
  const match = (text: string) => !term || text.toLowerCase().includes(term);

  const scheduleRows = schedule
    .filter((e) => match(`${e.name} ${e.room} ${DAYS[e.day]}`))
    .sort((a, b) => a.day - b.day || a.start - b.start);
  const taskRows = tasks.filter((t) => match(`${t.title} ${t.course?.name || ""} ${t.dosen || ""}`));
  const materiRows = materi.filter((m) => match(`${m.title} ${m.dosen}`));

  const count = tab === "schedule" ? scheduleRows.length : tab === "tasks" ? taskRows.length : materiRows.length;

  return (
    <AppShell>
      <DateLine />
      <PageTitle icon={<ManageIcon size={24} />}>Kelola data</PageTitle>
      <p className="hint" style={{ marginBottom: "var(--sp-4)" }}>
        Tambah, ubah, dan hapus data kelas secara langsung di database portal.
      </p>

      <AdminManagement onToast={showToast} />

      {availableTabs.length > 0 && (
        <>
          <div className="tabs" role="tablist" aria-label="Jenis data">
            {availableTabs.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                className={cx("tab", tab === t.key && "on")}
                onClick={() => {
                  setTab(t.key);
                  setQuery("");
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mg-bar">
            <div className="search">
              <SearchIcon size={22} />
              <input
                placeholder={`Cari ${NOUN[tab]}`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={`Cari ${NOUN[tab]}`}
              />
            </div>
            <button type="button" className="btn btn-solid" onClick={() => setEditor({ kind: tab, id: null })}>
              <PlusIcon size={18} />
              Tambah {NOUN[tab]}
            </button>
          </div>

          <div className="group-head">
            <span>Daftar {NOUN[tab]}</span>
            <span className="count">{count} Data</span>
          </div>

          {loading ? (
            <p className="empty">Memuat data...</p>
          ) : count === 0 ? (
            <p className="empty">{term ? "Data tidak ditemukan" : `Belum ada data ${NOUN[tab]}`}</p>
          ) : (
            <div className="mg-grid">
              {tab === "schedule" &&
                scheduleRows.map((e) => (
                  <Row
                    key={e.id}
                    icon={<CalendarIcon size={22} />}
                    iconClass={`c-${e.tone}`}
                    title={e.name}
                    meta={`${DAYS[e.day]} · ${formatRange(e.start, e.end)} · ${e.room}`}
                    tags={<Chip small>{e.mode}</Chip>}
                    onEdit={() => setEditor({ kind: "schedule", id: e.id })}
                    onDelete={() => askDelete("schedule", e.id, e.name)}
                  />
                ))}

              {tab === "tasks" &&
                taskRows.map((t) => (
                  <Row
                    key={t.id}
                    icon={<TasksIcon size={22} />}
                    iconClass="tone-accent"
                    title={t.title}
                    meta={`${t.course?.name || "Umum"} · ${t.dosen || "—"}`}
                    tags={
                      <>
                        <Chip small tone={t.status === "open" ? "blue" : "peach"}>
                          {t.status === "open" ? "Dibuka" : "Ditutup"}
                        </Chip>
                        <span className="with-ico muted">
                          <ClockIcon size={16} />
                          {formatIndoDayDateWib(t.dueAt)}
                        </span>
                      </>
                    }
                    onEdit={() => setEditor({ kind: "tasks", id: t.id })}
                    onDelete={() => askDelete("tasks", t.id, t.title)}
                  />
                ))}

              {tab === "materi" &&
                materiRows.map((m) => (
                  <Row
                    key={m.id}
                    icon={<FolderOpenIcon size={22} />}
                    iconClass="tone-accent"
                    title={m.title}
                    meta={m.dosen}
                    tags={
                      <>
                        <Chip small>{m.count} Berkas</Chip>
                        <Link href={`/materi/${m.id}`} className="inline-link" style={{ fontSize: "var(--fs-xs)" }}>
                          Kelola berkas
                        </Link>
                      </>
                    }
                    onEdit={() => setEditor({ kind: "materi", id: m.id })}
                    onDelete={() => askDelete("materi", m.id, m.title)}
                  />
                ))}
            </div>
          )}
        </>
      )}

      {editor?.kind === "schedule" && (
        <ScheduleForm
          key={editor.id ?? "new-sched"}
          item={schedule.find((e) => e.id === editor.id) ?? null}
          events={schedule}
          courses={courses}
          onClose={closeEditor}
          onDone={done}
        />
      )}
      {editor?.kind === "tasks" && (
        <TaskForm
          key={editor.id ?? "new-task"}
          item={tasks.find((t) => t.id === editor.id) ?? null}
          courses={courses}
          onClose={closeEditor}
          onDone={done}
        />
      )}
      {editor?.kind === "materi" && (
        <MateriForm
          key={editor.id ?? "new-materi"}
          item={materi.find((m) => m.id === editor.id) ?? null}
          courses={courses}
          defaultSemester={classInfo?.semester ?? ""}
          onClose={closeEditor}
          onDone={done}
        />
      )}

      {confirm && (
        <ConfirmModal
          title={confirm.title}
          text={confirm.text}
          label={confirm.label}
          danger={confirm.danger}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            const fn = confirm.run;
            setConfirm(null);
            void fn();
          }}
        />
      )}

      <div className="sr-only" aria-live="polite">
        {toast}
      </div>
      {toast && (
        <div className="toast" aria-hidden>
          {toast}
        </div>
      )}
    </AppShell>
  );
}
