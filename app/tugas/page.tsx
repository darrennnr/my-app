"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import { CapIcon, ChevronRightIcon, ClockIcon, TasksIcon } from "../components/icons";
import { DateLine, PageTitle, StatusPill } from "../components/ui";
import { api, type TaskDto } from "../lib/api-client";
import type { TaskStatus } from "../lib/data";
import { daysDiffWib, formatIndoDayDateWib } from "../lib/dates";

const FILTERS = [
  { key: "all", label: "Semua" },
  { key: "ok", label: "Selesai" },
  { key: "bad", label: "Belum" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

function toUiStatus(task: TaskDto): TaskStatus {
  return task.myStatus === "done" ? "ok" : "bad";
}

function TaskCard({ task }: { task: TaskDto }) {
  const status = toUiStatus(task);
  const courseName = task.course?.name ?? "Umum";
  return (
    <Link href={`/tugas/${task.id}`} className="card task">
      <div className="ico tone-accent">
        <CapIcon size={40} style={{ width: "70%", height: "auto" }} />
      </div>
      <div className="info">
        <div className="t">{task.title}</div>
        <div className="m">{courseName}</div>
        <div className="bottom">
          <span className="due-at">
            <ClockIcon size={16} />
            {formatIndoDayDateWib(task.dueAt)}
          </span>
          <StatusPill status={status} />
        </div>
      </div>
      <ChevronRightIcon size={22} />
    </Link>
  );
}

function TaskGroup({ title, tasks, showCount }: { title: string; tasks: TaskDto[]; showCount?: boolean }) {
  if (tasks.length === 0) return null;
  return (
    <>
      <div className="group-head">
        <span>{title}</span>
        {showCount && <span className="count">{tasks.length} Tugas</span>}
      </div>
      <div className="task-grid">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </>
  );
}

const matchesFilter = (status: TaskStatus, filter: FilterKey) => filter === "all" || status === filter;

/** Halaman 5: Daftar tugas */
export default function TugasPage() {
  const [tasks, setTasks] = useState<TaskDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>("all");

  useEffect(() => {
    let active = true;
    void api.tasks.list().then((res) => {
      if (!active) return;
      if (res.ok) setTasks(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const list = tasks.filter((t) => matchesFilter(toUiStatus(t), filter));
  const thisWeek = list.filter((t) => daysDiffWib(new Date(t.dueAt)) <= 7);
  const nextWeek = list.filter((t) => daysDiffWib(new Date(t.dueAt)) > 7);

  return (
    <AppShell>
      <DateLine />
      <PageTitle icon={<TasksIcon size={24} />}>Daftar tugas</PageTitle>

      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f.key} className={`tab ${filter === f.key ? "on" : ""}`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="empty">Memuat daftar tugas...</p>
      ) : (
        <>
          <TaskGroup title="Minggu ini & sebelumnya" tasks={thisWeek} showCount />
          <TaskGroup title="Minggu mendatang" tasks={nextWeek} />
          {list.length === 0 && <p className="empty">Tidak ada tugas</p>}
        </>
      )}
    </AppShell>
  );
}
