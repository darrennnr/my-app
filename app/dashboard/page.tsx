"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import AppShell from "../components/AppShell";
import {
  BookIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  DotsIcon,
  FolderOpenIcon,
  MegaphoneIcon,
  TasksIcon,
  WalletIcon,
} from "../components/icons";
import { useSession } from "../components/Providers";
import { Chip, Money, Pill, ProgressBar, SectionTitle, StatCard, StatGrid, StatusPill } from "../components/ui";
import { CAT_COLOR, mapAnnouncementDto, sortNewest, type Announcement } from "../lib/announcements";
import {
  api,
  type AgendaDto,
  type ClassInfoDto,
  type KasDataDto,
  type MaterialFolderDto,
  type TaskDto,
} from "../lib/api-client";
import {
  daysDiffWib,
  formatDateLineWib,
  formatIndoDayDateWib,
  formatIndoFullDateTimeWib,
  relativeDayWib,
  wibDayOfWeek,
} from "../lib/dates";
import { summarizeKasData } from "../lib/kas";
import { formatRange, mapScheduleDto, type ScheduleEvent } from "../lib/schedule";
import { formatRupiah, pad2 } from "../lib/utils";

const noopSubscribe = () => () => {};

/** Halaman 3: Dashboard */
export default function DashboardPage() {
  const { user } = useSession();
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const [note, setNote] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [tasks, setTasks] = useState<TaskDto[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [materi, setMateri] = useState<MaterialFolderDto[]>([]);
  const [agendas, setAgendas] = useState<AgendaDto[]>([]);
  const [kasData, setKasData] = useState<KasDataDto | null>(null);
  const [classInfo, setClassInfo] = useState<ClassInfoDto | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([
      api.tasks.list(),
      api.schedule.list(),
      api.announcements.list(),
      api.materials.list(),
      api.agenda.list(),
      api.kas.get(),
      api.profile.get(),
      api.preferences.get(),
    ]).then(([tRes, sRes, aRes, mRes, agRes, kRes, pRes, prefRes]) => {
      if (!active) return;
      if (tRes.ok) setTasks(tRes.data);
      if (sRes.ok) setSchedule(sRes.data.map(mapScheduleDto));
      if (aRes.ok) setAnnouncements(aRes.data.map(mapAnnouncementDto));
      if (mRes.ok) setMateri(mRes.data);
      if (agRes.ok) setAgendas(agRes.data);
      if (kRes.ok) setKasData(kRes.data);
      if (pRes.ok) setClassInfo(pRes.data.classInfo);
      if (prefRes.ok && typeof prefRes.data.extra?.dashboardNote === "string") {
        setNote(prefRes.data.extra.dashboardNote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const todayUiDay = mounted ? wibDayOfWeek(new Date()) - 1 : -1;
  const dateLine = mounted ? formatDateLineWib(new Date(), kasData?.setting.currentWeek) : "";

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  const handleNoteChange = (val: string) => {
    setNote(val);
    setNoteSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void api.preferences.save({ extra: { dashboardNote: val } }).then((res) => {
        if (res.ok) setNoteSaved(true);
      });
    }, 600);
  };

  const kas = useMemo(() => (kasData ? summarizeKasData(kasData) : null), [kasData]);

  const tasksDone = tasks.filter((t) => t.myStatus === "done").length;
  const tasksTotal = tasks.length;
  const tasksPercent = tasksTotal ? Math.round((tasksDone / tasksTotal) * 100) : 0;
  const upcomingTasks = tasks.filter((t) => t.myStatus !== "done").slice(0, 3);
  const latestMateri = materi.slice(0, 3);

  const unreadAnnouncements = announcements.filter((a) => !a.read);
  const latestAnnouncements = useMemo(
    () => [...(unreadAnnouncements.length ? unreadAnnouncements : announcements)].sort(sortNewest).slice(0, 3),
    [announcements, unreadAnnouncements]
  );

  const todayClasses = useMemo(
    () => schedule.filter((s) => s.day === todayUiDay).sort((a, b) => a.start - b.start),
    [schedule, todayUiDay]
  );

  const utsCountdown = useMemo(() => {
    if (!classInfo?.utsDate) return null;
    const days = daysDiffWib(new Date(classInfo.utsDate));
    if (days < 0) return null;
    if (days === 0) return "Hari ini UTS";
    if (days < 7) return `${days} hari lagi menuju UTS`;
    const weeks = Math.ceil(days / 7);
    return `${weeks} minggu lagi menuju UTS`;
  }, [classInfo]);

  const greetingName = user?.nickname || user?.name?.split(" ")[0] || "Mahasiswa";

  return (
    <AppShell>
      <div className="dash-head">
        <h2 className="greet">Halo, {greetingName}</h2>
        <p className="greet-sub" suppressHydrationWarning>
          {dateLine || "\u00A0"}
        </p>
        {utsCountdown && (
          <span className="countdown">
            <ClockIcon size={14} />
            {utsCountdown}
          </span>
        )}
      </div>

      {/* Ringkasan cepat */}
      <StatGrid>
        <StatCard
          label="Tugas Selesai"
          accessory={
            <span className="ico tone-ok">
              <CheckIcon size={18} />
            </span>
          }
          value={
            <>
              {pad2(tasksDone)}
              <small>/{tasksTotal}</small>
            </>
          }
        />
        <StatCard
          label="Belum Dibaca"
          accessory={
            <span className="ico tone-bad">
              <MegaphoneIcon size={18} />
            </span>
          }
          value={pad2(unreadAnnouncements.length)}
        />
        <StatCard
          label="Saldo Kas"
          accessory={
            <span className="ico tone-accent">
              <WalletIcon size={18} />
            </span>
          }
          value={<Money value={kas ? kas.saldo : 0} />}
        />
        <StatCard
          label="Kuliah Hari Ini"
          accessory={
            <span className="ico tone-warn">
              <BookIcon size={18} />
            </span>
          }
          value={pad2(todayClasses.length)}
        />
      </StatGrid>

      <div className="dash-grid">
        <section>
          {/* Jadwal hari ini */}
          <SectionTitle first href="/jadwal">
            Jadwal hari ini
          </SectionTitle>
          {todayClasses.length === 0 ? (
            <div className="card" style={{ padding: "var(--sp-4)" }}>
              <p className="muted" style={{ fontSize: "var(--fs-sm)" }}>
                Tidak ada jadwal kuliah hari ini.
              </p>
            </div>
          ) : (
            <div className="sched-row">
              {todayClasses.map((c) => (
                <article key={c.id} className="card sched-card">
                  <span className={`sched-tag ${c.tone}`} />
                  <h3>{c.name}</h3>
                  <div className="time">
                    <ClockIcon size={16} />
                    <span>{formatRange(c.start, c.end)}</span>
                  </div>
                  <p className="dosen">{c.lecturer}</p>
                  <div className="foot">
                    <Chip small>{c.mode}</Chip>
                    <span className="muted" style={{ fontSize: "var(--fs-xs)" }}>
                      {c.room}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Tugas mendatang */}
          <SectionTitle href="/tugas">Tugas mendatang</SectionTitle>
          <div className="card card-inset">
            <div className="mini-list">
              {upcomingTasks.length === 0 && <p className="empty">Tidak ada tugas mendatang</p>}
              {upcomingTasks.map((t) => (
                <Link key={t.id} href={`/tugas/${t.id}`} className="mini-row">
                  <span className="ico tone-accent">
                    <TasksIcon size={18} />
                  </span>
                  <span className="info">
                    <span className="t">{t.title}</span>
                    <span className="m">{formatIndoDayDateWib(t.dueAt)}</span>
                  </span>
                  <StatusPill status={t.myStatus === "done" ? "ok" : "bad"} small />
                </Link>
              ))}
            </div>
          </div>

          {/* Progres tugas */}
          <SectionTitle>Progres tugas</SectionTitle>
          <div className="card progress-card">
            <div className="progress-head">
              <span>
                {tasksDone} dari {tasksTotal} tugas selesai
              </span>
              <strong>{tasksPercent}%</strong>
            </div>
            <ProgressBar value={tasksPercent} tone="ok" label="Progres tugas" />
          </div>

          {/* Materi terbaru */}
          <SectionTitle href="/materi">Materi terbaru</SectionTitle>
          <div className="card card-inset">
            <div className="mini-list">
              {latestMateri.length === 0 && <p className="empty">Belum ada materi</p>}
              {latestMateri.map((m) => (
                <Link key={m.id} href={`/materi/${m.id}`} className="mini-row">
                  <span className="ico tone-accent">
                    <FolderOpenIcon size={18} />
                  </span>
                  <span className="info">
                    <span className="t">{m.title}</span>
                    <span className="m">{m.dosen}</span>
                  </span>
                  <span className="end">{m.count} berkas</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section>
          {/* Ringkasan kas */}
          <SectionTitle first href="/kas" linkLabel="Detail">
            Ringkasan kas
          </SectionTitle>
          <StatGrid cols={2}>
            <StatCard label="Pemasukan" accessory={<i className="dot ok" />} value={<Money value={kas ? kas.pemasukan : 0} />} />
            <StatCard label="Pengeluaran" accessory={<i className="dot bad" />} value={<Money value={kas ? kas.pengeluaran : 0} />} />
          </StatGrid>
          <div className="card progress-card" style={{ marginTop: "calc(-1 * var(--sp-2))" }}>
            <div className="progress-head">
              <span>Iuran terkumpul</span>
              <strong>{kas ? kas.persen : 0}%</strong>
            </div>
            <ProgressBar value={kas ? kas.persen : 0} label="Iuran terkumpul" />
            <div className="progress-foot">
              <span>
                {formatRupiah(kas ? kas.totalIuran : 0)} dari {formatRupiah(kas ? kas.target : 0)}
              </span>
              <span>{kas ? kas.menunggak : 0} menunggak</span>
            </div>
          </div>

          {/* Pengumuman terbaru */}
          <SectionTitle href="/pengumuman">Pengumuman terbaru</SectionTitle>
          <div className="card card-inset">
            <div className="mini-list">
              {latestAnnouncements.length === 0 && <p className="empty">Belum ada pengumuman</p>}
              {latestAnnouncements.map((a) => (
                <Link key={a.id} href="/pengumuman" className="mini-row">
                  <span className={`ico c-${CAT_COLOR[a.cat]}`}>
                    <MegaphoneIcon size={18} />
                  </span>
                  <span className="info">
                    <span className="t">{a.title}</span>
                    <span className="m">
                      {a.cat} · {relativeDayWib(a.publishedAt)}
                    </span>
                  </span>
                  {a.important && (
                    <Pill tone="bad" small>
                      Penting
                    </Pill>
                  )}
                </Link>
              ))}
            </div>
          </div>

          {/* Agenda mendatang */}
          <SectionTitle href="/jadwal">Agenda mendatang</SectionTitle>
          <div className="card card-inset">
            <div className="mini-list">
              {agendas.length === 0 && <p className="empty">Belum ada agenda</p>}
              {agendas.slice(0, 4).map((a) => (
                <div key={a.id} className="mini-row">
                  <span className="ico tone-warn">
                    <CalendarIcon size={18} />
                  </span>
                  <span className="info">
                    <span className="t">{a.title}</span>
                    <span className="m">{formatIndoFullDateTimeWib(a.startAt)}</span>
                  </span>
                  <span className="end">{a.location || "—"}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Catatan pribadi */}
          <div className="card notes">
            <div className="head">
              <span className="lbl">Catatan {noteSaved ? "· Tersimpan" : ""}</span>
              <span className="btn-ghost" aria-hidden>
                <DotsIcon size={18} />
              </span>
            </div>
            <textarea
              value={note}
              onChange={(e) => handleNoteChange(e.target.value)}
              aria-label="Catatan"
              placeholder="Tulis catatan singkat (tersimpan otomatis)"
            />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
