"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { api, type ClassInfoDto, type NotificationDto, type SessionUserDto } from "../lib/api-client";
import { isNotifEnabled, type AppNotification, type NotifType } from "../lib/notifications";
import {
  applyPrefs,
  getPrefsServerSnapshot,
  getPrefsSnapshot,
  resetPrefs,
  resolveTheme,
  subscribePrefs,
  updatePrefs,
  type NotifyKey,
  type Preferences,
  type ResolvedTheme,
} from "../lib/preferences";
import { formatTimeWib } from "../lib/dates";

/* ---------- Sesi & RBAC ---------- */
type SessionContextValue = {
  user: SessionUserDto | null;
  loading: boolean;
  refresh: () => Promise<void>;
  hasPermission: (perm: string | string[]) => boolean;
  logout: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUserDto | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await api.me();
    if (res.ok) {
      setUser(res.data.user);
    } else {
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void api.me().then((res) => {
      if (!active) return;
      if (res.ok) setUser(res.data.user);
      else setUser(null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const hasPermission = useCallback(
    (perm: string | string[]) => {
      if (!user) return false;
      if (user.roles.includes("ADMIN")) return true;
      const list = Array.isArray(perm) ? perm : [perm];
      return list.some((p) => user.permissions.includes(p));
    },
    [user]
  );

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({ user, loading, refresh, hasPermission, logout }),
    [user, loading, refresh, hasPermission, logout]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession harus dipakai di dalam <Providers>");
  return ctx;
}

/* ---------- Identitas kelas (dari tabel ClassInfo) ---------- */
type ClassInfoContextValue = {
  classInfo: ClassInfoDto | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const ClassInfoContext = createContext<ClassInfoContextValue | null>(null);

function ClassInfoProvider({ children }: { children: ReactNode }) {
  const [classInfo, setClassInfo] = useState<ClassInfoDto | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await api.classInfo.get();
    setClassInfo(res.ok ? res.data : null);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void api.classInfo.get().then((res) => {
      if (!active) return;
      setClassInfo(res.ok ? res.data : null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<ClassInfoContextValue>(
    () => ({ classInfo, loading, refresh }),
    [classInfo, loading, refresh]
  );

  return <ClassInfoContext.Provider value={value}>{children}</ClassInfoContext.Provider>;
}

export function useClassInfo() {
  const ctx = useContext(ClassInfoContext);
  if (!ctx) throw new Error("useClassInfo harus dipakai di dalam <Providers>");
  return ctx;
}

/* ---------- Preferensi ---------- */
type PreferencesContextValue = {
  prefs: Preferences;
  resolvedTheme: ResolvedTheme;
  setPref: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  setNotify: (key: NotifyKey, value: boolean) => void;
  toggleTheme: () => void;
  reset: () => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const subscribeSystemTheme = (callback: () => void) => {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};
const getSystemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;
const getSystemDarkServer = () => false;

function syncPrefsToServer(next: Preferences) {
  void api.preferences.save({
    theme: next.theme,
    notifyTask: next.notify.tugas,
    notifyKas: next.notify.kas,
    notifySched: next.notify.jadwal,
    extra: {
      fontScale: next.fontScale,
      highContrast: next.highContrast,
      reduceMotion: next.reduceMotion,
      underlineLinks: next.underlineLinks,
      largeTargets: next.largeTargets,
      relaxedSpacing: next.relaxedSpacing,
      notifyPengumuman: next.notify.pengumuman,
      notifyMateri: next.notify.materi,
    },
  });
}

function PreferencesProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const prefs = useSyncExternalStore(subscribePrefs, getPrefsSnapshot, getPrefsServerSnapshot);
  const systemDark = useSyncExternalStore(subscribeSystemTheme, getSystemDark, getSystemDarkServer);
  const resolvedTheme = resolveTheme(prefs.theme, systemDark);

  useEffect(() => {
    applyPrefs(document.documentElement, prefs, resolvedTheme);
  }, [prefs, resolvedTheme]);

  // Sinkronkan preferensi dari DB ketika user login
  useEffect(() => {
    if (!user) return;
    let active = true;
    void api.preferences.get().then((res) => {
      if (!active || !res.ok) return;
      const d = res.data;
      const ex = d.extra || {};
      const cur = getPrefsSnapshot();
      updatePrefs({
        theme: (d.theme as Preferences["theme"]) ?? cur.theme,
        fontScale: (ex.fontScale as Preferences["fontScale"]) ?? cur.fontScale,
        highContrast: typeof ex.highContrast === "boolean" ? ex.highContrast : cur.highContrast,
        reduceMotion: typeof ex.reduceMotion === "boolean" ? ex.reduceMotion : cur.reduceMotion,
        underlineLinks: typeof ex.underlineLinks === "boolean" ? ex.underlineLinks : cur.underlineLinks,
        largeTargets: typeof ex.largeTargets === "boolean" ? ex.largeTargets : cur.largeTargets,
        relaxedSpacing: typeof ex.relaxedSpacing === "boolean" ? ex.relaxedSpacing : cur.relaxedSpacing,
        notify: {
          tugas: d.notifyTask,
          kas: d.notifyKas,
          jadwal: d.notifySched,
          pengumuman: typeof ex.notifyPengumuman === "boolean" ? ex.notifyPengumuman : cur.notify.pengumuman,
          materi: typeof ex.notifyMateri === "boolean" ? ex.notifyMateri : cur.notify.materi,
        },
      });
    });
    return () => {
      active = false;
    };
  }, [user]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      prefs,
      resolvedTheme,
      setPref: (key, val) => {
        updatePrefs({ [key]: val } as Partial<Preferences>);
        if (user) syncPrefsToServer(getPrefsSnapshot());
      },
      setNotify: (key, val) => {
        updatePrefs({ notify: { ...getPrefsSnapshot().notify, [key]: val } });
        if (user) syncPrefsToServer(getPrefsSnapshot());
      },
      toggleTheme: () => {
        updatePrefs({ theme: resolvedTheme === "dark" ? "light" : "dark" });
        if (user) syncPrefsToServer(getPrefsSnapshot());
      },
      reset: () => {
        resetPrefs();
        if (user) syncPrefsToServer(getPrefsSnapshot());
      },
    }),
    [prefs, resolvedTheme, user]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences harus dipakai di dalam <Providers>");
  return ctx;
}

/* ---------- Notifikasi (terhubung ke database via /api/notifications) ---------- */
type NotificationsContextValue = {
  items: AppNotification[];
  hiddenCount: number;
  unreadCount: number;
  loading: boolean;
  refresh: () => Promise<void>;
  markRead: (id: string) => void;
  toggleRead: (id: string) => void;
  markAllRead: () => void;
  remove: (id: string) => void;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

function mapNotification(dto: NotificationDto): AppNotification {
  const validTypes: NotifType[] = ["tugas", "jadwal", "kas", "pengumuman", "materi", "sistem"];
  const type: NotifType = validTypes.includes(dto.type) ? dto.type : "sistem";
  return {
    id: dto.id,
    type,
    title: dto.title,
    body: dto.body ?? "",
    createdAt: dto.createdAt,
    time: formatTimeWib(dto.createdAt),
    href: dto.link || "/notifikasi",
    read: dto.isRead,
    important: dto.isImportant,
  };
}

function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const { prefs } = usePreferences();
  const [all, setAll] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setAll([]);
      return;
    }
    setLoading(true);
    const res = await api.notifications.list();
    if (res.ok) {
      setAll(res.data.items.map(mapNotification));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const patchLocal = useCallback(
    (match: (n: AppNotification) => boolean, changes: (n: AppNotification) => Partial<AppNotification>) =>
      setAll((prev) => prev.map((n) => (match(n) ? { ...n, ...changes(n) } : n))),
    []
  );

  const value = useMemo<NotificationsContextValue>(() => {
    const items = all.filter((n) => isNotifEnabled(n.type, prefs.notify));
    return {
      items,
      hiddenCount: all.length - items.length,
      unreadCount: items.filter((n) => !n.read).length,
      loading,
      refresh,
      markRead: (id) => {
        patchLocal((n) => n.id === id, () => ({ read: true }));
        void api.notifications.markRead(id, true);
      },
      toggleRead: (id) => {
        const target = all.find((n) => n.id === id);
        const nextRead = target ? !target.read : true;
        patchLocal((n) => n.id === id, () => ({ read: nextRead }));
        void api.notifications.markRead(id, nextRead);
      },
      markAllRead: () => {
        patchLocal((n) => isNotifEnabled(n.type, prefs.notify), () => ({ read: true }));
        void api.notifications.markAllRead();
      },
      remove: (id) => {
        setAll((prev) => prev.filter((n) => n.id !== id));
        void api.notifications.remove(id);
      },
    };
  }, [all, prefs.notify, loading, refresh, patchLocal]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications harus dipakai di dalam <Providers>");
  return ctx;
}

/** Dipasang sekali di app/layout.tsx */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ClassInfoProvider>
        <PreferencesProvider>
          <NotificationsProvider>{children}</NotificationsProvider>
        </PreferencesProvider>
      </ClassInfoProvider>
    </SessionProvider>
  );
}