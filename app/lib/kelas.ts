import type { CategoryTone } from "./data";

export type ClassRole =
  | "Administrator"
  | "Komting"
  | "Sekretaris"
  | "Bendahara"
  | "PJ Mata Kuliah"
  | "Koord. Piket"
  | "Anggota";

export const ROLE_TONE: Record<ClassRole, CategoryTone | undefined> = {
  Administrator: "blue",
  Komting: "blue",
  Sekretaris: "peach",
  Bendahara: "green",
  "PJ Mata Kuliah": "pink",
  "Koord. Piket": "peach",
  Anggota: undefined,
};

export function getClassRoleLabel(roles: string[]): ClassRole {
  if (roles.includes("KETUA_KELAS")) return "Komting";
  if (roles.includes("SEKRETARIS")) return "Sekretaris";
  if (roles.includes("BENDAHARA")) return "Bendahara";
  if (roles.includes("PJ_MK")) return "PJ Mata Kuliah";
  if (roles.includes("KOORD_PIKET")) return "Koord. Piket";
  if (roles.includes("ADMIN")) return "Administrator";
  return "Anggota";
}

export function sortRoster<T extends { name: string; roles: string[]; nrp?: string | null }>(users: T[]) {
  return users
    .map((u) => ({ ...u, role: getClassRoleLabel(u.roles) }))
    .sort((a, b) => {
      const aNrp = a.nrp ?? "";
      const bNrp = b.nrp ?? "";
      // Yang tidak punya NRP ditaruh paling bawah
      if (aNrp && !bNrp) return -1;
      if (!aNrp && bNrp) return 1;
      return aNrp.localeCompare(bNrp, "id", { numeric: true }) || a.name.localeCompare(b.name, "id");
    });
}