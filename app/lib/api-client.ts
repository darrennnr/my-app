/** Client-side helper for calling backend APIs */

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; details?: unknown; status?: number };

export type SessionUserDto = {
  id: string;
  email: string;
  name: string;
  nickname: string | null;
  nrp: string | null;
  avatarUrl: string | null;
  mustChangePassword: boolean;
  roles: string[];
  permissions: string[];
};

export type CourseDto = {
  id: string;
  code: string;
  name: string;
  lecturer: string | null;
  sks: number;
  semester: number;
  color: string | null;
};

export type TaskStatusDto = {
  id: string;
  taskId: string;
  userId: string;
  status: string;
  submittedAt: string | null;
  fileName: string | null;
  note: string | null;
};

export type TaskDto = {
  id: string;
  courseId: string | null;
  course: CourseDto | null;
  title: string;
  description: string | null;
  dosen: string | null;
  type: string;
  openedAt: string | null;
  dueAt: string;
  fileName: string | null;
  fileMime: string | null;
  hasAttachment: boolean;
  status: string;
  myStatus: string;
  mySubmittedAt?: string | null;
  myFileName?: string | null;
  myNote?: string | null;
  statuses?: TaskStatusDto[];
};

export type ScheduleDto = {
  id: string;
  courseId: string | null;
  course: CourseDto | null;
  title: string;
  dayOfWeek: number; // 0=Minggu, 1=Senin ... 5=Jumat, 6=Sabtu
  startTime: string; // "08:00"
  endTime: string; // "09:40"
  room: string | null;
  lecturer: string | null;
  mode: string; // "Luring" | "Daring"
  type: string;
  notes: string | null;
  color: string | null;
  taskCount?: number;
  taskIndicator?: "ok" | "bad" | null;
};

export type MaterialFolderDto = {
  id: string;
  title: string;
  dosen: string;
  semester: string;
  courseId: string | null;
  courseName?: string | null;
  count: number;
  createdAt: string;
};

export type MaterialFileDto = {
  id: string;
  title: string;
  description: string | null;
  fileName: string | null;
  fileUrl: string | null;
  fileKind: "folder" | "pdf" | "doc" | "img" | "zip";
  fileSize: string | null;
  category: string | null;
  hasContent: boolean;
  createdAt: string;
};

export type MaterialFolderDetailDto = {
  id: string;
  title: string;
  dosen: string;
  semester: string;
  course: CourseDto | null;
  materials: MaterialFileDto[];
};

export type AnnouncementDto = {
  id: string;
  title: string;
  body: string;
  category: "Akademik" | "Kegiatan" | "Kas" | "Umum";
  priority: "low" | "normal" | "high";
  isPinned: boolean;
  whenText: string | null;
  place: string | null;
  publishedAt: string;
  author: string;
  read: boolean;
};

export type NotificationDto = {
  id: string;
  title: string;
  body: string | null;
  type: "tugas" | "jadwal" | "kas" | "pengumuman" | "materi" | "sistem";
  link: string | null;
  isRead: boolean;
  isImportant: boolean;
  createdAt: string;
};

export type KasSettingDto = {
  id: number;
  weeklyFee: number;
  initialBalance: number;
  currentWeek: number;
  totalWeeks: number;
};

export type KasPaymentDto = {
  id: string;
  userId: string;
  week: number;
  amount: number;
  paidAt: string;
  note: string | null;
};

export type KasExpenseDto = {
  id: string;
  date: string;
  note: string;
  category: string;
  amount: number;
  tone: string | null;
};

export type KasStudentDto = {
  id: string;
  name: string;
  nrp: string | null;
};

export type KasDataDto = {
  setting: KasSettingDto;
  payments: KasPaymentDto[];
  expenses: KasExpenseDto[];
  users: KasStudentDto[];
};

export type AgendaDto = {
  id: string;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string | null;
  location: string | null;
  type: string;
};

export type ProfileDto = {
  id: string;
  email: string;
  name: string;
  nrp: string | null;
  nickname: string | null;
  avatarUrl: string | null;
  phone: string | null;
  address: string | null;
  hobby: string | null;
  organization: string | null;
  languages: string | null;
  social: string | null;
  studyProgram: string | null;
  faculty: string | null;
  batch: string | null;
  advisor: string | null;
  isActive: boolean;
  roles: string[];
};

export type ClassInfoDto = {
  id: number;
  name: string;
  semester: string;
  academicYear: string;
  semesterStart: string | null;
  utsDate: string | null;
};

export type RosterStudentDto = {
  id: string;
  name: string;
  nrp: string | null;
  roles: string[];
};

export type AdminUserDto = {
  id: string;
  name: string;
  email: string;
  nrp: string | null;
  isActive: boolean;
  mustChangePassword?: boolean;
  roles: string[];
  kasPaymentCount?: number;
};

export async function request<T>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
      credentials: "include",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      return {
        ok: false,
        status: res.status,
        error: json?.error || res.statusText || "Permintaan gagal",
        details: json?.details,
      };
    }
    return { ok: true, data: json.data as T };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Network error" };
  }
}

export const api = {
  login: (email: string, password: string) =>
    request<{ user: SessionUserDto }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () => request<{ message: string }>("/api/auth/logout", { method: "POST" }),

  me: () => request<{ user: SessionUserDto }>("/api/auth/me"),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ changed: boolean }>("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  profile: {
    get: () =>
      request<{ profile: ProfileDto; classInfo: ClassInfoDto | null; roster: RosterStudentDto[] }>(
        "/api/profile"
      ),
    update: (data: Partial<ProfileDto>) =>
      request<ProfileDto>("/api/profile", { method: "PATCH", body: JSON.stringify(data) }),
  },

  classInfo: {
    get: () => request<ClassInfoDto | null>("/api/class-info"),
    update: (data: Partial<Omit<ClassInfoDto, "id">>) =>
      request<ClassInfoDto>("/api/class-info", {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  system: {
    info: () =>
      request<{ version: string; database: "connected" | "disconnected"; engine: string }>(
        "/api/system-info"
      ),
  },

  preferences: {
    get: () =>
      request<{
        theme: string;
        locale: string;
        notifyTask: boolean;
        notifyKas: boolean;
        notifySched: boolean;
        extra: Record<string, unknown>;
      }>("/api/preferences"),
    save: (data: Record<string, unknown>) =>
      request("/api/preferences", { method: "PUT", body: JSON.stringify(data) }),
  },

  courses: {
    list: () => request<CourseDto[]>("/api/courses"),
  },

  tasks: {
    list: () => request<TaskDto[]>("/api/tasks"),
    get: (id: string) => request<TaskDto>(`/api/tasks/${encodeURIComponent(id)}`),
    create: (data: Record<string, unknown>) =>
      request<TaskDto>("/api/tasks", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      request<TaskDto>(`/api/tasks?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    remove: (id: string) =>
      request(`/api/tasks?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
    submit: (id: string, data: { status: "done" | "pending"; fileName?: string | null; note?: string | null }) =>
      request(`/api/tasks/${encodeURIComponent(id)}`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  schedule: {
    list: () => request<ScheduleDto[]>("/api/schedule"),
    create: (data: Record<string, unknown>) =>
      request<ScheduleDto>("/api/schedule", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      request<ScheduleDto>(`/api/schedule?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    remove: (id: string) =>
      request(`/api/schedule?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
  },

  materials: {
    list: () => request<MaterialFolderDto[]>("/api/materials"),
    createFolder: (data: Record<string, unknown>) =>
      request<MaterialFolderDto>("/api/materials", { method: "POST", body: JSON.stringify(data) }),
    updateFolder: (id: string, data: Record<string, unknown>) =>
      request(`/api/materials?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    removeFolder: (id: string) =>
      request(`/api/materials?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
    getFolder: (id: string) =>
      request<MaterialFolderDetailDto>(`/api/materials/${encodeURIComponent(id)}`),
    addFile: (folderId: string, data: Record<string, unknown>) =>
      request<MaterialFileDto>(`/api/materials/${encodeURIComponent(folderId)}`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    removeFile: (folderId: string, fileId: string) =>
      request(`/api/materials/${encodeURIComponent(folderId)}?fileId=${encodeURIComponent(fileId)}`, {
        method: "DELETE",
      }),
  },

  kas: {
    get: () => request<KasDataDto>("/api/kas"),
    togglePayment: (userId: string, week: number, paid: boolean, amount?: number) =>
      request("/api/kas", {
        method: "POST",
        body: JSON.stringify({ kind: "payment", userId, week, paid, amount }),
      }),
    addExpense: (data: { date: string; note: string; category: string; amount: number; tone?: string }) =>
      request<KasExpenseDto>("/api/kas", {
        method: "POST",
        body: JSON.stringify({ kind: "expense", ...data }),
      }),
    removeExpense: (expenseId: string) =>
      request(`/api/kas?expenseId=${encodeURIComponent(expenseId)}`, { method: "DELETE" }),
    updateSetting: (data: Omit<KasSettingDto, "id">) =>
      request<KasSettingDto>("/api/kas", {
        method: "POST",
        body: JSON.stringify({ kind: "setting", ...data }),
      }),
  },

  announcements: {
    list: () => request<AnnouncementDto[]>("/api/announcements"),
    create: (data: Record<string, unknown>) =>
      request<AnnouncementDto>("/api/announcements", { method: "POST", body: JSON.stringify(data) }),
    patch: (data: Record<string, unknown>) =>
      request("/api/announcements", { method: "PATCH", body: JSON.stringify(data) }),
    remove: (id: string) =>
      request(`/api/announcements?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
  },

  notifications: {
    list: () => request<{ items: NotificationDto[]; unread: number }>("/api/notifications"),
    markRead: (id: string, isRead = true) =>
      request("/api/notifications", { method: "PATCH", body: JSON.stringify({ id, isRead }) }),
    markAllRead: () =>
      request("/api/notifications", { method: "PATCH", body: JSON.stringify({ markAllRead: true }) }),
    remove: (id: string) =>
      request(`/api/notifications?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
  },

  agenda: {
    list: () => request<AgendaDto[]>("/api/agenda"),
    create: (data: Record<string, unknown>) =>
      request<AgendaDto>("/api/agenda", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      request<AgendaDto>(`/api/agenda?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    remove: (id: string) =>
      request(`/api/agenda?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
  },

  users: {
    list: () => request<AdminUserDto[]>("/api/users"),
    create: (data: Record<string, unknown>) =>
      request("/api/users", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Record<string, unknown>) =>
      request(`/api/users?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    remove: (id: string, permanent = false) =>
      request(`/api/users?id=${encodeURIComponent(id)}${permanent ? "&permanent=1" : ""}`, {
        method: "DELETE",
      }),
  },
};
