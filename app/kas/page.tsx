"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import AppShell from "../components/AppShell";
import { CheckIcon, ClockIcon, CrossIcon, GearIcon, PlusIcon, SearchIcon, TrashIcon, WalletIcon } from "../components/icons";
import { useSession } from "../components/Providers";
import { Chip, DateLine, Money, PageTitle, Pill, ProgressBar, SectionTitle, StatCard, StatGrid } from "../components/ui";
import { api, type KasDataDto } from "../lib/api-client";
import { todayDateInputWib } from "../lib/dates";
import { summarizeKasData, withRunningBalance } from "../lib/kas";
import { cx, formatRupiah } from "../lib/utils";

const TABS = [
  { key: "iuran", label: "Iuran Mahasiswa" },
  { key: "keluar", label: "Pengeluaran" },
] as const;

type KasTab = (typeof TABS)[number]["key"];

/** Halaman 6: Kas kelas */
export default function KasPage() {
  const { hasPermission } = useSession();
  const canManage = hasPermission("kas.manage");

  const [tab, setTab] = useState<KasTab>("iuran");
  const [data, setData] = useState<KasDataDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [showExpModal, setShowExpModal] = useState(false);
  const [expDate, setExpDate] = useState(() => todayDateInputWib());
  const [expNote, setExpNote] = useState("");
  const [expCategory, setExpCategory] = useState("Kebutuhan");
  const [expAmount, setExpAmount] = useState("");
  const [expTone, setExpTone] = useState("blue");
  const [busy, setBusy] = useState(false);

  const [showSetModal, setShowSetModal] = useState(false);
  const [setWeeklyFee, setSetWeeklyFee] = useState("0");
  const [setInitialBalance, setSetInitialBalance] = useState("0");
  const [setCurrentWeek, setSetCurrentWeek] = useState("1");
  const [setTotalWeeks, setSetTotalWeeks] = useState("1");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const loadKas = useCallback(async () => {
    const res = await api.kas.get();
    if (res.ok) setData(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void api.kas.get().then((res) => {
      if (!active) return;
      if (res.ok) setData(res.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!showExpModal && !showSetModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowExpModal(false);
        setShowSetModal(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showExpModal, showSetModal]);

  const openSetModal = () => {
    if (!data) return;
    setSetWeeklyFee(String(data.setting.weeklyFee));
    setSetInitialBalance(String(data.setting.initialBalance));
    setSetCurrentWeek(String(data.setting.currentWeek));
    setSetTotalWeeks(String(data.setting.totalWeeks));
    setShowSetModal(true);
  };

  const handleSaveSetting = async (e: FormEvent) => {
    e.preventDefault();
    const weeklyFee = Number(setWeeklyFee);
    const initialBalance = Number(setInitialBalance);
    const currentWeek = Number(setCurrentWeek);
    const totalWeeks = Number(setTotalWeeks);

    if (!Number.isInteger(weeklyFee) || weeklyFee <= 0) {
      showToast("Iuran mingguan harus lebih dari 0");
      return;
    }
    if (!Number.isInteger(initialBalance) || initialBalance < 0) {
      showToast("Saldo awal tidak valid");
      return;
    }
    if (!Number.isInteger(currentWeek) || !Number.isInteger(totalWeeks) || currentWeek < 1 || totalWeeks < 1) {
      showToast("Minggu berjalan dan total minggu tidak valid");
      return;
    }
    if (currentWeek > totalWeeks) {
      showToast("Minggu berjalan tidak boleh melebihi total minggu");
      return;
    }

    setBusy(true);
    const res = await api.kas.updateSetting({ weeklyFee, initialBalance, currentWeek, totalWeeks });
    setBusy(false);
    if (!res.ok) {
      showToast(res.error || "Gagal menyimpan pengaturan kas");
      return;
    }
    setShowSetModal(false);
    await loadKas();
    showToast("Pengaturan kas disimpan");
  };

  const toggleWeek = async (userId: string, weekIndexZero: number, currentlyPaid: boolean) => {
    if (!canManage || !data) return;
    if (data.setting.weeklyFee <= 0) {
      showToast("Atur iuran kas terlebih dahulu");
      return;
    }
    const week = weekIndexZero + 1;
    if (week > data.setting.currentWeek) return;

    const res = await api.kas.togglePayment(userId, week, !currentlyPaid, data.setting.weeklyFee);
    if (!res.ok) {
      showToast(res.error || "Gagal memperbarui pembayaran");
      return;
    }
    await loadKas();
    showToast(!currentlyPaid ? `Iuran M${week} ditandai lunas` : `Iuran M${week} dibatalkan`);
  };

  const handleAddExpense = async (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(expAmount);
    if (!expNote.trim() || !Number.isInteger(amount) || amount <= 0) {
      showToast("Isi keterangan dan nominal pengeluaran dengan benar");
      return;
    }
    setBusy(true);
    const res = await api.kas.addExpense({
      date: expDate,
      note: expNote.trim(),
      category: expCategory,
      amount,
      tone: expTone,
    });
    setBusy(false);
    if (!res.ok) {
      showToast(res.error || "Gagal menambah pengeluaran");
      return;
    }
    setShowExpModal(false);
    setExpNote("");
    setExpAmount("");
    await loadKas();
    showToast("Pengeluaran ditambahkan");
  };

  const handleDeleteExpense = async (expenseId: string) => {
    const res = await api.kas.removeExpense(expenseId);
    if (!res.ok) {
      showToast(res.error || "Gagal menghapus pengeluaran");
      return;
    }
    await loadKas();
    showToast("Pengeluaran dihapus");
  };

  const summary = useMemo(() => (data ? summarizeKasData(data) : null), [data]);
  const expenses = useMemo(
    () => (summary && data ? withRunningBalance(summary.pemasukan, data.expenses) : []),
    [summary, data]
  );

  const term = query.trim().toLowerCase();
  const filteredRows = useMemo(
    () =>
      summary
        ? summary.rows.filter(
            (r) => r.name.toLowerCase().includes(term) || r.nrp.toLowerCase().includes(term)
          )
        : [],
    [summary, term]
  );

  if (loading || !summary || !data) {
    return (
      <AppShell>
        <DateLine />
        <PageTitle icon={<WalletIcon size={24} />}>Kas kelas</PageTitle>
        <p className="empty">Memuat data kas...</p>
      </AppShell>
    );
  }

  const { setting } = summary;

  return (
    <AppShell>
      <DateLine week={setting.currentWeek} />
      <PageTitle icon={<WalletIcon size={24} />}>Kas kelas</PageTitle>

      {canManage && (
        <div className="act-row" style={{ justifyContent: "flex-end", marginBottom: "var(--sp-3)" }}>
          <button type="button" className="btn btn-outline" onClick={openSetModal}>
            <GearIcon size={16} />
            Atur kas
          </button>
        </div>
      )}

      {/* Ringkasan */}
      <StatGrid>
        <StatCard label="Saldo Awal" value={<Money value={setting.initialBalance} />} />
        <StatCard label="Pemasukan" accessory={<i className="dot ok" />} value={<Money value={summary.pemasukan} />} />
        <StatCard label="Pengeluaran" accessory={<i className="dot bad" />} value={<Money value={summary.pengeluaran} />} />
        <StatCard label="Saldo Akhir" variant="dark" value={<Money value={summary.saldo} />} />
      </StatGrid>

      {/* Tab */}
      <div className="tabs two">
        {TABS.map((t) => (
          <button key={t.key} className={cx("tab", tab === t.key && "on")} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Iuran */}
      {tab === "iuran" && (
        <>
          <div className="kas-toolbar">
            <div className="search">
              <SearchIcon size={22} />
              <input
                placeholder="Cari nama atau NRP"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Cari mahasiswa"
              />
            </div>
            <div className="kas-meta">
              <Chip>Iuran {formatRupiah(setting.weeklyFee)} / minggu</Chip>
              <span className="muted">
                {canManage
                  ? "Ketuk kotak minggu untuk mengubah status bayar"
                  : "Status iuran mingguan dikelola oleh Bendahara"}
              </span>
            </div>
          </div>

          <div className="card xl-wrap">
            <table className="xl">
              <thead>
                <tr>
                  <th className="s1">No</th>
                  <th className="s2">Nama</th>
                  <th>NRP</th>
                  {Array.from({ length: setting.totalWeeks }, (_, w) => (
                    <th key={w} className="ctr">
                      M{w + 1}
                    </th>
                  ))}
                  <th className="r">Total Bayar</th>
                  <th className="r">Tunggakan</th>
                  <th className="ctr">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, n) => (
                  <tr key={row.id}>
                    <td className="s1">{n + 1}</td>
                    <td className="s2">{row.name}</td>
                    <td className="muted-cell">{row.nrp}</td>
                    {Array.from({ length: setting.totalWeeks }, (_, w) => {
                      const notYet = w >= setting.currentWeek;
                      const isPaid = row.weeksPaid[w];
                      const state = notYet ? "off" : isPaid ? "ok" : "bad";
                      const stateLabel = notYet ? "belum berjalan" : isPaid ? "sudah bayar" : "belum bayar";
                      return (
                        <td key={w} className="ctr">
                          <button
                            type="button"
                            className={`wk ${state}`}
                            disabled={notYet || !canManage}
                            onClick={() => toggleWeek(row.id, w, isPaid)}
                            aria-label={`${row.name} minggu ${w + 1}: ${stateLabel}`}
                          >
                            {notYet ? "–" : isPaid ? <CheckIcon size={16} /> : <CrossIcon size={16} />}
                          </button>
                        </td>
                      );
                    })}
                    <td className="r">{formatRupiah(row.total)}</td>
                    <td className="r">{row.tunggakan > 0 ? formatRupiah(row.tunggakan) : "–"}</td>
                    <td className="ctr">
                      <Pill tone={row.tunggakan > 0 ? "bad" : "ok"} small>
                        {row.tunggakan > 0 ? "Menunggak" : "Lunas"}
                      </Pill>
                    </td>
                  </tr>
                ))}
                {filteredRows.length === 0 && (
                  <tr>
                    <td colSpan={setting.totalWeeks + 6} className="empty">
                      Mahasiswa tidak ditemukan
                    </td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td className="s1" />
                  <td className="s2">Total ({data.users.length} mahasiswa)</td>
                  <td />
                  {summary.perWeek.map((count, w) => (
                    <td key={w} className="ctr">
                      {w < setting.currentWeek ? `${count}/${data.users.length}` : "–"}
                    </td>
                  ))}
                  <td className="r">{formatRupiah(summary.totalIuran)}</td>
                  <td className="r">{formatRupiah(summary.tunggakan)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}

      {/* Pengeluaran */}
      {tab === "keluar" && (
        <>
          <div className="group-head">
            <span>Penggunaan kas</span>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-3)" }}>
              <span className="count">{expenses.length} Transaksi</span>
              {canManage && (
                <button type="button" className="btn btn-solid" onClick={() => setShowExpModal(true)}>
                  <PlusIcon size={16} />
                  Catat pengeluaran
                </button>
              )}
            </div>
          </div>

          <div className="card xl-wrap exp-table">
            <table className="xl">
              <thead>
                <tr>
                  <th className="s1">No</th>
                  <th>Tanggal</th>
                  <th>Keterangan</th>
                  <th>Kategori</th>
                  <th className="r">Nominal</th>
                  <th className="r">Sisa Kas</th>
                  {canManage && <th className="ctr">Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {expenses.map((e, n) => (
                  <tr key={e.id}>
                    <td className="s1">{n + 1}</td>
                    <td className="muted-cell">{e.date}</td>
                    <td>{e.note}</td>
                    <td>
                      <Chip tone={e.tone}>{e.cat}</Chip>
                    </td>
                    <td className="r">{formatRupiah(e.amount)}</td>
                    <td className="r">{formatRupiah(e.sisa)}</td>
                    {canManage && (
                      <td className="ctr">
                        <button
                          type="button"
                          className="btn-ghost danger"
                          aria-label={`Hapus ${e.note}`}
                          onClick={() => handleDeleteExpense(e.id)}
                        >
                          <TrashIcon size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td className="s1" />
                  <td colSpan={3}>Total pengeluaran</td>
                  <td className="r">{formatRupiah(summary.pengeluaran)}</td>
                  <td className="r">{formatRupiah(summary.saldo)}</td>
                  {canManage && <td />}
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="exp-cards">
            {expenses.map((e) => (
              <div key={e.id} className="card exp-card">
                <div className="exp-card-row">
                  <Chip tone={e.tone}>{e.cat}</Chip>
                  <strong>{formatRupiah(e.amount)}</strong>
                </div>
                <div className="t">{e.note}</div>
                <div className="exp-card-row m">
                  <span className="with-ico">
                    <ClockIcon size={16} />
                    {e.date}
                  </span>
                  <span>Sisa {formatRupiah(e.sisa)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Perhitungan saldo akhir */}
      <SectionTitle>Perhitungan saldo akhir</SectionTitle>
      <div className="recap-grid">
        <div className="card recap">
          <div className="rc-row">
            <span>Saldo awal semester</span>
            <span>{formatRupiah(setting.initialBalance)}</span>
          </div>
          <div className="rc-row">
            <span>Iuran terkumpul (M1 - M{setting.currentWeek})</span>
            <span>+ {formatRupiah(summary.totalIuran)}</span>
          </div>
          <div className="rc-row strong">
            <span>Total pemasukan</span>
            <span>{formatRupiah(summary.pemasukan)}</span>
          </div>
          <div className="rc-row">
            <span>Total pengeluaran</span>
            <span>- {formatRupiah(summary.pengeluaran)}</span>
          </div>
          <div className="rc-total">
            <span>Saldo akhir</span>
            <span>{formatRupiah(summary.saldo)}</span>
          </div>
        </div>

        <div className="card recap">
          <div className="rc-row">
            <span>Iuran terkumpul</span>
            <span>{summary.persen}%</span>
          </div>
          <ProgressBar value={summary.persen} label="Iuran terkumpul" />
          <div className="rc-row">
            <span>Target sampai M{setting.currentWeek}</span>
            <span>{formatRupiah(summary.target)}</span>
          </div>
          <div className="rc-row">
            <span>Terkumpul</span>
            <span>{formatRupiah(summary.totalIuran)}</span>
          </div>
          <div className="rc-row">
            <span>Belum dibayar</span>
            <span>{formatRupiah(summary.tunggakan)}</span>
          </div>
          <div className="rc-row">
            <span>Mahasiswa menunggak</span>
            <span>{summary.menunggak} orang</span>
          </div>
        </div>
      </div>

      {showSetModal && (
        <div className="modal-bg" onClick={() => setShowSetModal(false)}>
          <form
            className="modal ann-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Pengaturan kas"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveSetting}
          >
            <h3>Pengaturan kas</h3>
            <div className="form-grid two">
              <div className="form-field">
                <label htmlFor="set-fee">Iuran per minggu (Rp)</label>
                <input
                  id="set-fee"
                  type="number"
                  min={1}
                  className="input"
                  required
                  value={setWeeklyFee}
                  onChange={(e) => setSetWeeklyFee(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="set-balance">Saldo awal (Rp)</label>
                <input
                  id="set-balance"
                  type="number"
                  min={0}
                  className="input"
                  required
                  value={setInitialBalance}
                  onChange={(e) => setSetInitialBalance(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="set-current">Minggu berjalan</label>
                <input
                  id="set-current"
                  type="number"
                  min={1}
                  max={52}
                  className="input"
                  required
                  value={setCurrentWeek}
                  onChange={(e) => setSetCurrentWeek(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="set-total">Total minggu</label>
                <input
                  id="set-total"
                  type="number"
                  min={1}
                  max={52}
                  className="input"
                  required
                  value={setTotalWeeks}
                  onChange={(e) => setSetTotalWeeks(e.target.value)}
                />
              </div>
            </div>
            <p className="field-hint">
              Isi dengan nominal dan periode kas kelas yang sebenarnya. Data tersimpan di database.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setShowSetModal(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-solid" disabled={busy}>
                {busy ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showExpModal && (
        <div className="modal-bg" onClick={() => setShowExpModal(false)}>
          <form
            className="modal ann-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Catat pengeluaran kas"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddExpense}
          >
            <h3>Catat pengeluaran kas</h3>
            <div className="form-field">
              <label htmlFor="exp-date">Tanggal</label>
              <input
                id="exp-date"
                type="date"
                className="input"
                required
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="exp-note">Keterangan</label>
              <input
                id="exp-note"
                className="input"
                required
                placeholder="Contoh: Fotokopi soal latihan"
                value={expNote}
                onChange={(e) => setExpNote(e.target.value)}
              />
            </div>
            <div className="form-grid two">
              <div className="form-field">
                <label htmlFor="exp-cat">Kategori</label>
                <input
                  id="exp-cat"
                  className="input"
                  required
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="exp-tone">Warna</label>
                <select
                  id="exp-tone"
                  className="input"
                  value={expTone}
                  onChange={(e) => setExpTone(e.target.value)}
                >
                  <option value="blue">Biru</option>
                  <option value="peach">Oranye</option>
                  <option value="pink">Merah muda</option>
                  <option value="green">Hijau</option>
                </select>
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="exp-amt">Nominal (Rp)</label>
              <input
                id="exp-amt"
                type="number"
                min={1}
                className="input"
                required
                placeholder="25000"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setShowExpModal(false)}>
                Batal
              </button>
              <button type="submit" className="btn btn-solid" disabled={busy}>
                {busy ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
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
