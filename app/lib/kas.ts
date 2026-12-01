import type { KasDataDto, KasExpenseDto } from "./api-client";
import type { CategoryTone } from "./data";
import { formatIndoShortDateWib } from "./dates";

export type ExpenseView = {
  id: string;
  date: string;
  rawDate: string;
  note: string;
  cat: string;
  tone: CategoryTone;
  amount: number;
};

const VALID_TONES: CategoryTone[] = ["blue", "peach", "pink", "green"];

export function mapExpense(dto: KasExpenseDto): ExpenseView {
  const tone: CategoryTone = VALID_TONES.includes(dto.tone as CategoryTone)
    ? (dto.tone as CategoryTone)
    : "blue";
  return {
    id: dto.id,
    date: formatIndoShortDateWib(dto.date),
    rawDate: dto.date,
    note: dto.note,
    cat: dto.category,
    tone,
    amount: dto.amount,
  };
}

export function summarizeKasData(data: KasDataDto) {
  const { setting, payments, expenses, users } = data;
  const totalWeeks = setting.totalWeeks;
  const currentWeek = setting.currentWeek;
  const weeklyFee = setting.weeklyFee;
  const initialBalance = setting.initialBalance;

  const paidMap = new Map<string, number>();
  for (const p of payments) {
    paidMap.set(`${p.userId}:${p.week}`, p.amount);
  }

  const rows = users.map((student, index) => {
    const weeksPaid = Array.from({ length: totalWeeks }, (_, idx) => {
      const w = idx + 1;
      return paidMap.has(`${student.id}:${w}`);
    });
    const paidUpToCurrent = weeksPaid.slice(0, currentWeek).filter(Boolean).length;
    const total = Array.from({ length: totalWeeks }, (_, idx) => paidMap.get(`${student.id}:${idx + 1}`) ?? 0).reduce(
      (s, v) => s + v,
      0
    );
    const tunggakan = Math.max(0, (currentWeek - paidUpToCurrent) * weeklyFee);
    return {
      id: student.id,
      name: student.name,
      nrp: student.nrp || "—",
      index,
      weeksPaid,
      count: paidUpToCurrent,
      total,
      tunggakan,
    };
  });

  const perWeek = Array.from({ length: totalWeeks }, (_, idx) => {
    const w = idx + 1;
    return users.filter((u) => paidMap.has(`${u.id}:${w}`)).length;
  });

  const totalIuran = rows.reduce((sum, r) => sum + r.total, 0);
  const target = users.length * currentWeek * weeklyFee;
  const pemasukan = initialBalance + totalIuran;
  const pengeluaran = expenses.reduce((sum, e) => sum + e.amount, 0);

  return {
    setting,
    rows,
    perWeek,
    totalIuran,
    target,
    tunggakan: Math.max(0, target - totalIuran),
    menunggak: rows.filter((r) => r.tunggakan > 0).length,
    pemasukan,
    pengeluaran,
    saldo: pemasukan - pengeluaran,
    persen: target > 0 ? Math.min(100, Math.round((totalIuran / target) * 100)) : 0,
  };
}

export function withRunningBalance(pemasukan: number, expenses: KasExpenseDto[]) {
  let running = pemasukan;
  return expenses.map((exp) => {
    const view = mapExpense(exp);
    running -= view.amount;
    return { ...view, sisa: running };
  });
}
