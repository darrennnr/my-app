import type { ScheduleDto } from "./api-client";
import type { CategoryTone, TaskStatus } from "./data";
import { pad2 } from "./utils";

export type ScheduleMode = "Luring" | "Daring";

export type ScheduleEvent = {
  id: string;
  courseId: string | null;
  day: number; // 0 = Senin ... 4 = Jumat (DB: dayOfWeek 1..5)
  name: string;
  lecturer: string;
  start: number; // jam desimal
  end: number;
  room: string;
  mode: ScheduleMode;
  tone: CategoryTone;
  type: string;
  notes: string;
  task?: TaskStatus;
  taskCount: number;
};

export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
export const START_HOUR = 7;
export const MAX_END = 18;

/** "08.40" atau "08:40" -> 8.667 */
export const parseClock = (value: string) => {
  const [h, m] = value.replace(":", ".").split(".").map(Number);
  return h + m / 60;
};

/** 8.667 -> "08.40" */
export const formatTime = (t: number) => {
  const total = Math.round(t * 60);
  return `${pad2(Math.floor(total / 60))}.${pad2(total % 60)}`;
};

/** 8.667 -> "08:40" (format DB/input) */
export const formatDbTime = (t: number) => formatTime(t).replace(".", ":");

export const formatRange = (start: number, end: number) => `${formatTime(start)} - ${formatTime(end)}`;

const VALID_TONES: CategoryTone[] = ["blue", "peach", "pink", "green"];

export function mapScheduleDto(dto: ScheduleDto): ScheduleEvent {
  const toneRaw = dto.color || dto.course?.color || "blue";
  const tone: CategoryTone = VALID_TONES.includes(toneRaw as CategoryTone)
    ? (toneRaw as CategoryTone)
    : "blue";
  return {
    id: dto.id,
    courseId: dto.courseId,
    day: dto.dayOfWeek - 1, // DB 1=Senin -> UI 0=Senin
    name: dto.title,
    lecturer: dto.lecturer || dto.course?.lecturer || "—",
    start: parseClock(dto.startTime),
    end: parseClock(dto.endTime),
    room: dto.room || "—",
    mode: dto.mode === "Daring" ? "Daring" : "Luring",
    tone,
    type: dto.type,
    notes: dto.notes || "",
    task: dto.taskIndicator ?? undefined,
    taskCount: dto.taskCount ?? 0,
  };
}
