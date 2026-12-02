"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import AppShell from "../components/AppShell";
import { BookIcon, CalendarIcon, ClockIcon, PinIcon } from "../components/icons";
import { useSession } from "../components/Providers";
import { Chip, DateLine, PageTitle, SectionTitle } from "../components/ui";
import { api, type AgendaDto } from "../lib/api-client";
import { formatIndoFullDateTimeWib } from "../lib/dates";
import {
  DAYS,
  MAX_END,
  START_HOUR,
  formatDbTime,
  formatRange,
  mapScheduleDto,
  type ScheduleEvent as ClassEvent,
} from "../lib/schedule";
import { cx, pad2 } from "../lib/utils";

type DragMode = "move" | "resize-start" | "resize-end";

type DragData = {
  id: string;
  event: ClassEvent;
  mode: DragMode;
  pointerId: number;
  startX: number;
  startY: number;
  origDay: number;
  origStart: number;
  origEnd: number;
  duration: number;
  moved: boolean;
  day: number;
  start: number;
  end: number;
};

type DragPreview = {
  id: string;
  mode: DragMode;
  day: number;
  start: number;
  end: number;
  moved: boolean;
  colWidth: number;
};

const HOURS = Array.from({ length: MAX_END - START_HOUR + 1 }, (_, i) => START_HOUR + i);

const HOUR_HEIGHT = 64;
const TOP_OFFSET = 10;
const TIME_COL = 48;
const SNAP_STEP = 1 / 12; // 5 menit
const DRAG_THRESHOLD = 5;

const snapToFiveMinutes = (t: number) => Math.round(t * 12) / 12;

/** Halaman 4: Jadwal minggu ini */
export default function JadwalPage() {
  const { hasPermission } = useSession();
  const canEdit = hasPermission("schedule.manage");

  const [events, setEvents] = useState<ClassEvent[]>([]);
  const [agendas, setAgendas] = useState<AgendaDto[]>([]);
  const [selected, setSelected] = useState<ClassEvent | null>(null);
  const [drag, setDrag] = useState<DragPreview | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const dragRef = useRef<DragData | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([api.schedule.list(), api.agenda.list()]).then(([sRes, aRes]) => {
      if (!active) return;
      if (sRes.ok) setEvents(sRes.data.map(mapScheduleDto));
      if (aRes.ok) setAgendas(aRes.data);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const endDragListeners = () => {
    cleanupRef.current?.();
    cleanupRef.current = null;
  };

  const commitMove = async (id: string, day: number, start: number, end: number, mode: DragMode = "move") => {
    const clash = events.find(
      (o) => o.id !== id && o.day === day && start < o.end - 1e-6 && end > o.start + 1e-6
    );
    if (clash) {
      showToast(`Bentrok dengan ${clash.name} (${formatRange(clash.start, clash.end)})`);
      return;
    }

    const prevEvents = events;
    setEvents((cur) => cur.map((e) => (e.id === id ? { ...e, day, start, end } : e)));

    const res = await api.schedule.update(id, {
      dayOfWeek: day + 1,
      startTime: formatDbTime(start),
      endTime: formatDbTime(end),
    });

    if (!res.ok) {
      setEvents(prevEvents);
      showToast(res.error || "Gagal memperbarui jadwal");
    } else {
      showToast(mode === "move" ? "Jadwal diperbarui" : "Durasi jadwal diperbarui");
    }
  };

  const handlePointerDown = (
    e: ReactPointerEvent<HTMLElement>,
    event: ClassEvent,
    mode: DragMode = "move"
  ) => {
    if (!canEdit) return;
    if (dragRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const rect = bodyRef.current?.getBoundingClientRect();
    const colWidth = rect ? (rect.width - TIME_COL) / DAYS.length : 0;

    dragRef.current = {
      id: event.id,
      event,
      mode,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origDay: event.day,
      origStart: event.start,
      origEnd: event.end,
      duration: event.end - event.start,
      moved: false,
      day: event.day,
      start: event.start,
      end: event.end,
    };

    setDrag({ id: event.id, mode, day: event.day, start: event.start, end: event.end, moved: false, colWidth });

    const onMove = (pe: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur || pe.pointerId !== cur.pointerId) return;

      const dx = pe.clientX - cur.startX;
      const dy = pe.clientY - cur.startY;

      if (!cur.moved) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        cur.moved = true;
      }

      pe.preventDefault();

      const bodyEl = bodyRef.current;
      if (!bodyEl) return;

      const r = bodyEl.getBoundingClientRect();
      const width = (r.width - TIME_COL) / DAYS.length;
      if (width <= 0) return;

      let day = cur.origDay;
      let start = cur.origStart;
      let end = cur.origEnd;
      const delta = dy / HOUR_HEIGHT;

      if (cur.mode === "resize-start") {
        // Tarik tepi atas: ubah jam mulai, jam selesai tetap.
        start = snapToFiveMinutes(cur.origStart + delta);
        start = Math.max(START_HOUR, Math.min(cur.origEnd - SNAP_STEP, start));
        end = cur.origEnd;
      } else if (cur.mode === "resize-end") {
        // Tarik tepi bawah: ubah jam selesai, jam mulai tetap.
        end = snapToFiveMinutes(cur.origEnd + delta);
        end = Math.max(cur.origStart + SNAP_STEP, Math.min(MAX_END, end));
        start = cur.origStart;
      } else {
        day = Math.max(0, Math.min(DAYS.length - 1, cur.origDay + Math.round(dx / width)));
        const duration = Math.min(cur.duration, MAX_END - START_HOUR);

        start = snapToFiveMinutes(cur.origStart + delta);
        start = Math.max(START_HOUR, Math.min(MAX_END - duration, start));

        end = snapToFiveMinutes(start + duration);
        if (end > MAX_END) {
          end = MAX_END;
          start = snapToFiveMinutes(end - duration);
        }
        if (end <= start) end = start + SNAP_STEP;
      }

      cur.day = day;
      cur.start = start;
      cur.end = end;

      setDrag({ id: cur.id, mode: cur.mode, day, start, end, moved: true, colWidth: width });
    };

    const finish = (pe: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur || pe.pointerId !== cur.pointerId) return;

      dragRef.current = null;
      endDragListeners();

      if (cur.moved) {
        void commitMove(cur.id, cur.day, cur.start, cur.end, cur.mode);
      } else {
        setSelected(cur.event);
      }

      setDrag(null);
    };

    const cancel = (pe: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur || pe.pointerId !== cur.pointerId) return;

      dragRef.current = null;
      endDragListeners();
      setDrag(null);
    };

    cleanupRef.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", cancel);
    };

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", cancel);
  };

  const isDragging = Boolean(drag && drag.moved);

  return (
    <AppShell>
      <DateLine />

      <div className="page-bar">
        <PageTitle icon={<CalendarIcon size={24} />}>Jadwal minggu ini</PageTitle>
        <span className="hint">
          {canEdit
            ? "Klik untuk detail, drag untuk memindahkan, tarik tepi atas/bawah untuk ubah durasi"
            : "Klik untuk melihat detail mata kuliah"}
        </span>
      </div>

      <div className="card tt-wrap">
        <div className="tt">
          <div className="tt-head">
            <span style={{ display: "grid", placeItems: "center" }}>
              <ClockIcon size={22} />
            </span>
            {DAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div ref={bodyRef} className={cx("tt-body", isDragging && "is-dragging")}>
            {isDragging && (
              <div className="snap-layer" aria-hidden="true">
                {Array.from({ length: (MAX_END - START_HOUR) * 2 + 1 }).map((_, i) => (
                  <span
                    key={i}
                    className={cx("snap-line", i % 2 === 1 && "half")}
                    style={{ top: TOP_OFFSET + i * 0.5 * HOUR_HEIGHT }}
                  />
                ))}
              </div>
            )}

            <div className="tt-times">
              {HOURS.map((h) => (
                <span key={h} style={{ top: TOP_OFFSET + (h - START_HOUR) * HOUR_HEIGHT }}>
                  {pad2(h)}.00
                </span>
              ))}
            </div>

            {DAYS.map((day, dayIndex) => (
              <div key={day} className={cx("tt-col", isDragging && drag?.mode === "move" && drag.day === dayIndex && "drop-target")}>
                {events
                  .filter((e) => e.day === dayIndex)
                  .map((e) => {
                    const dragging = drag && drag.id === e.id && drag.moved ? drag : null;
                    const resizing = Boolean(dragging && dragging.mode !== "move");
                    const viewStart = dragging && resizing ? dragging.start : e.start;
                    const viewEnd = dragging && resizing ? dragging.end : e.end;
                    const dx = dragging && !resizing ? (dragging.day - e.day) * dragging.colWidth : 0;
                    const dy = dragging && !resizing ? (dragging.start - e.start) * HOUR_HEIGHT : 0;
                    const label = dragging ? formatRange(dragging.start, dragging.end) : formatRange(e.start, e.end);

                    return (
                      <button
                        type="button"
                        key={e.id}
                        className={cx("ev", `c-${e.tone}`, dragging && "dragging")}
                        style={{
                          top: TOP_OFFSET + (viewStart - START_HOUR) * HOUR_HEIGHT,
                          height: (viewEnd - viewStart) * HOUR_HEIGHT,
                          transform: dragging && !resizing ? `translate(${dx}px, ${dy}px)` : undefined,
                          cursor: canEdit ? "grab" : "pointer",
                        }}
                        onPointerDown={(evt) => handlePointerDown(evt, e)}
                        onClick={() => {
                          if (!canEdit) setSelected(e);
                        }}
                        onKeyDown={(evt) => {
                          if (evt.key === "Enter" || evt.key === " ") {
                            evt.preventDefault();
                            setSelected(e);
                          }
                        }}
                      >
                        {canEdit && (
                          <>
                            <span
                              className="ev-resize top"
                              aria-hidden="true"
                              onPointerDown={(evt) => {
                                evt.stopPropagation();
                                handlePointerDown(evt, e, "resize-start");
                              }}
                            />
                            <span
                              className="ev-resize bottom"
                              aria-hidden="true"
                              onPointerDown={(evt) => {
                                evt.stopPropagation();
                                handlePointerDown(evt, e, "resize-end");
                              }}
                            />
                          </>
                        )}
                        <div>
                          <div className="name">{e.name}</div>
                          <div>{label}</div>
                          <div>{e.room}</div>
                          <div>{e.mode}</div>
                        </div>
                        {e.task && (
                          <div className="tug">
                            <span>{e.taskCount || 1} Tugas</span>
                            <i className={cx("dot", e.task)} />
                          </div>
                        )}
                      </button>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <SectionTitle>Agenda lainnya</SectionTitle>
      {agendas.length === 0 && <p className="empty">Belum ada agenda tambahan</p>}
      {agendas.map((a) => (
        <div key={a.id} className="card agenda-card">
          <div className="meta-row title">
            <BookIcon size={16} />
            {a.title}
          </div>
          <div className="meta-row">
            <ClockIcon size={16} />
            {formatIndoFullDateTimeWib(a.startAt)}
          </div>
          <div className="meta-row">
            <PinIcon size={16} />
            {a.location || "Lokasi belum ditentukan"}
          </div>
        </div>
      ))}

      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>{selected.name}</h3>
            <div className="meta-row">
              <ClockIcon size={20} />
              {DAYS[selected.day]} · {formatRange(selected.start, selected.end)}
            </div>
            <div className="meta-row">
              <PinIcon size={20} />
              {selected.room}
            </div>
            {selected.lecturer !== "—" && (
              <div className="meta-row">
                <BookIcon size={20} />
                {selected.lecturer}
              </div>
            )}
            <div className="meta-row">
              <Chip>{selected.mode}</Chip>
              {selected.task && <Chip>{selected.taskCount || 1} Tugas</Chip>}
            </div>
            <button className="btn btn-solid btn-block" onClick={() => setSelected(null)} autoFocus>
              Tutup
            </button>
          </div>
        </div>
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
