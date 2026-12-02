"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { EditIcon, PlusIcon, TrashIcon } from "../components/icons";
import { useSession } from "../components/Providers";
import { Chip } from "../components/ui";
import { api, type AdminUserDto, type AgendaDto } from "../lib/api-client";
import { formatIndoFullDateTimeWib } from "../lib/dates";
import { cx } from "../lib/utils";

const ALL_ROLES = [
  "MAHASISWA",
  "KETUA_KELAS",
  "SEKRETARIS",
  "BENDAHARA",
  "PJ_MK",
  "KOORD_PIKET",
  "ADMIN",
] as const;

function toDateTimeLocalWib(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const wibMs = d.getTime() + 7 * 60 * 60 * 1000;
  return new Date(wibMs).toISOString().slice(0, 16);
}

export default function AdminManagement({ onToast }: { onToast?: (msg: string) => void }) {
  const { user: currentUser, hasPermission } = useSession();
  const canUsers = hasPermission("user.manage");
  const canAgenda = hasPermission("agenda.manage");
  const isAdmin = currentUser?.roles.includes("ADMIN") ?? false;

  const [tab, setTab] = useState<"users" | "agenda">(canUsers ? "users" : "agenda");
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [agendas, setAgendas] = useState<AgendaDto[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  // Form tambah user
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nrp, setNrp] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("MAHASISWA");

  // Form tambah agenda
  const [title, setTitle] = useState("");
  const [startAt, setStartAt] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  // Modal edit user
  const [editingUser, setEditingUser] = useState<AdminUserDto | null>(null);
  const [editUserName, setEditUserName] = useState("");
  const [editUserEmail, setEditUserEmail] = useState("");
  const [editUserNrp, setEditUserNrp] = useState("");
  const [editUserRoles, setEditUserRoles] = useState<string[]>([]);
  const [editUserActive, setEditUserActive] = useState(true);

  // Modal edit agenda
  const [editingAgenda, setEditingAgenda] = useState<AgendaDto | null>(null);
  const [editAgendaTitle, setEditAgendaTitle] = useState("");
  const [editAgendaStart, setEditAgendaStart] = useState("");
  const [editAgendaLocation, setEditAgendaLocation] = useState("");
  const [editAgendaDesc, setEditAgendaDesc] = useState("");

  // Modal konfirmasi hapus
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    text: string;
    run: () => Promise<void>;
  } | null>(null);

  useEffect(() => {
    if (canUsers && !canAgenda) setTab("users");
    else if (!canUsers && canAgenda) setTab("agenda");
  }, [canUsers, canAgenda]);

  const load = useCallback(async () => {
    if (!canUsers && !canAgenda) return;
    setErr("");
    const [uRes, aRes] = await Promise.all([
      canUsers ? api.users.list() : Promise.resolve(null),
      canAgenda ? api.agenda.list() : Promise.resolve(null),
    ]);
    if (uRes) {
      if (uRes.ok) setUsers(uRes.data);
      else setErr(uRes.error);
    }
    if (aRes) {
      if (aRes.ok) setAgendas(aRes.data);
      else setErr(aRes.error);
    }
  }, [canUsers, canAgenda]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!editingUser && !editingAgenda && !confirmDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditingUser(null);
        setEditingAgenda(null);
        setConfirmDelete(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editingUser, editingAgenda, confirmDelete]);

  if (!canUsers && !canAgenda) return null;

  const availableRoles = isAdmin ? ALL_ROLES : ALL_ROLES.filter((r) => r !== "ADMIN");

  const addUser = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await api.users.create({
      name: name.trim(),
      email: email.trim(),
      nrp: nrp.trim() || null,
      password,
      roles: [role],
    });
    setBusy(false);
    if (!res.ok) {
      setErr(res.error);
      return;
    }
    setName("");
    setEmail("");
    setNrp("");
    setPassword("");
    await load();
    onToast?.("Akun pengguna ditambahkan");
  };

  const openEditUser = (u: AdminUserDto) => {
    setEditingUser(u);
    setEditUserName(u.name);
    setEditUserEmail(u.email);
    setEditUserNrp(u.nrp || "");
    setEditUserRoles(u.roles.length ? u.roles : ["MAHASISWA"]);
    setEditUserActive(u.isActive);
  };

  const toggleEditRole = (r: string) => {
    setEditUserRoles((prev) =>
      prev.includes(r) ? (prev.length > 1 ? prev.filter((x) => x !== r) : prev) : [...prev, r]
    );
  };

  const saveEditUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setBusy(true);
    setErr("");
    const res = await api.users.update(editingUser.id, {
      name: editUserName.trim(),
      email: editUserEmail.trim(),
      nrp: editUserNrp.trim() || null,
      roles: editUserRoles,
      isActive: editUserActive,
    });
    setBusy(false);
    if (!res.ok) {
      setErr(res.error);
      return;
    }
    setEditingUser(null);
    await load();
    onToast?.("Akun pengguna diperbarui");
  };

  const askDeactivateUser = (u: AdminUserDto) =>
    setConfirmDelete({
      title: "Nonaktifkan akun?",
      text: `Akun ${u.name} akan dinonaktifkan (riwayat kas & absensi tetap terjaga). Setelah nonaktif, akun bisa dihapus permanen.`,
      run: async () => {
        const res = await api.users.remove(u.id);
        if (!res.ok) setErr(res.error);
        else {
          await load();
          onToast?.("Akun dinonaktifkan");
        }
      },
    });

  const askPermanentDeleteUser = (u: AdminUserDto) => {
    const payments = u.kasPaymentCount ?? 0;
    const kasWarning =
      payments > 0
        ? ` ${payments} catatan iuran kas milik akun ini juga akan terhapus, sehingga pemasukan dan saldo kas ikut berkurang.`
        : "";
    setConfirmDelete({
      title: "Hapus akun permanen?",
      text: `Akun ${u.name} beserta status tugas, notifikasi, absensi, piket, dan preferensinya akan dihapus dari database dan tidak bisa dikembalikan.${kasWarning}`,
      run: async () => {
        const res = await api.users.remove(u.id, true);
        if (!res.ok) setErr(res.error);
        else {
          await load();
          onToast?.("Akun dihapus permanen");
        }
      },
    });
  };

  const addAgenda = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await api.agenda.create({
      title: title.trim(),
      startAt,
      location: location.trim() || null,
      description: description.trim() || null,
    });
    setBusy(false);
    if (!res.ok) {
      setErr(res.error);
      return;
    }
    setTitle("");
    setStartAt("");
    setLocation("");
    setDescription("");
    await load();
    onToast?.("Agenda ditambahkan");
  };

  const openEditAgenda = (a: AgendaDto) => {
    setEditingAgenda(a);
    setEditAgendaTitle(a.title);
    setEditAgendaStart(toDateTimeLocalWib(a.startAt));
    setEditAgendaLocation(a.location || "");
    setEditAgendaDesc(a.description || "");
  };

  const saveEditAgenda = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingAgenda) return;
    setBusy(true);
    setErr("");
    const res = await api.agenda.update(editingAgenda.id, {
      title: editAgendaTitle.trim(),
      startAt: editAgendaStart,
      location: editAgendaLocation.trim() || null,
      description: editAgendaDesc.trim() || null,
    });
    setBusy(false);
    if (!res.ok) {
      setErr(res.error);
      return;
    }
    setEditingAgenda(null);
    await load();
    onToast?.("Agenda diperbarui");
  };

  return (
    <section className="card" style={{ marginBottom: "var(--sp-5)", padding: "var(--sp-5)" }}>
      <h3 style={{ fontSize: "var(--fs-lg)", fontWeight: 600, marginBottom: 4 }}>
        Kelola akun & agenda
      </h3>
      <p className="hint" style={{ marginBottom: "var(--sp-3)" }}>
        Perubahan tersimpan langsung ke database portal.
      </p>

      <div className="tabs" role="tablist" aria-label="Administrasi">
        {canUsers && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === "users"}
            className={cx("tab", tab === "users" && "on")}
            onClick={() => setTab("users")}
          >
            Akun pengguna ({users.length})
          </button>
        )}
        {canAgenda && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === "agenda"}
            className={cx("tab", tab === "agenda" && "on")}
            onClick={() => setTab("agenda")}
          >
            Agenda ({agendas.length})
          </button>
        )}
      </div>

      {err && (
        <p className="field-error" role="alert" style={{ marginBottom: "var(--sp-3)" }}>
          {err}
        </p>
      )}

      {tab === "users" && canUsers && (
        <>
          <form onSubmit={addUser} className="form-grid two" style={{ marginBottom: "var(--sp-4)" }}>
            <div className="form-field">
              <label htmlFor="adm-name">Nama lengkap</label>
              <input
                id="adm-name"
                className="input"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="adm-email">Email</label>
              <input
                id="adm-email"
                className="input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="adm-nrp">NRP (opsional)</label>
              <input
                id="adm-nrp"
                className="input"
                value={nrp}
                onChange={(e) => setNrp(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="adm-pwd">Password awal</label>
              <input
                id="adm-pwd"
                className="input"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="adm-role">Role</label>
              <select
                id="adm-role"
                className="input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {availableRoles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field" style={{ justifyContent: "end" }}>
              <button type="submit" className="btn btn-solid" disabled={busy}>
                <PlusIcon size={16} />
                Tambah akun
              </button>
            </div>
          </form>

          <div className="mg-grid">
            {users.map((u) => {
              const isSelf = u.id === currentUser?.id;
              const canTouchAdmin = isAdmin || !u.roles.includes("ADMIN");
              return (
                <article key={u.id} className="card mg-row">
                  <div className="mg-info">
                    <div className="mg-title">{u.name}</div>
                    <div className="mg-meta">
                      {u.email}
                      {u.nrp ? ` · ${u.nrp}` : ""}
                    </div>
                    <div className="mg-tags">
                      {u.roles.map((r) => (
                        <Chip key={r} small tone={r === "ADMIN" ? "peach" : "blue"}>
                          {r}
                        </Chip>
                      ))}
                      {!u.isActive && (
                        <Chip small tone="pink">
                          Nonaktif
                        </Chip>
                      )}
                    </div>
                  </div>
                  <div className="mg-actions">
                    <button
                      type="button"
                      className="btn-ghost"
                      aria-label={`Ubah ${u.name}`}
                      title="Ubah"
                      onClick={() => openEditUser(u)}
                    >
                      <EditIcon size={18} />
                    </button>
                    {!isSelf && u.isActive && (
                      <button
                        type="button"
                        className="btn-ghost danger"
                        aria-label={`Nonaktifkan ${u.name}`}
                        title="Nonaktifkan"
                        onClick={() => askDeactivateUser(u)}
                      >
                        <TrashIcon size={18} />
                      </button>
                    )}
                    {!isSelf && !u.isActive && canTouchAdmin && (
                      <button
                        type="button"
                        className="btn-ghost danger"
                        aria-label={`Hapus permanen ${u.name}`}
                        title="Hapus permanen"
                        onClick={() => askPermanentDeleteUser(u)}
                      >
                        <TrashIcon size={18} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {tab === "agenda" && canAgenda && (
        <>
          <form onSubmit={addAgenda} className="form-grid two" style={{ marginBottom: "var(--sp-4)" }}>
            <div className="form-field">
              <label htmlFor="ag-title">Judul agenda</label>
              <input
                id="ag-title"
                className="input"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ag-start">Tanggal & waktu (WIB)</label>
              <input
                id="ag-start"
                className="input"
                type="datetime-local"
                required
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ag-loc">Lokasi</label>
              <input
                id="ag-loc"
                className="input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ag-desc">Keterangan</label>
              <input
                id="ag-desc"
                className="input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="form-field">
              <button type="submit" className="btn btn-solid" disabled={busy}>
                <PlusIcon size={16} />
                Tambah agenda
              </button>
            </div>
          </form>

          <div className="mg-grid">
            {agendas.map((a) => (
              <article key={a.id} className="card mg-row">
                <div className="mg-info">
                  <div className="mg-title">{a.title}</div>
                  <div className="mg-meta">
                    {formatIndoFullDateTimeWib(a.startAt)} · {a.location || "Lokasi belum diisi"}
                  </div>
                </div>
                <div className="mg-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    aria-label={`Ubah ${a.title}`}
                    onClick={() => openEditAgenda(a)}
                  >
                    <EditIcon size={18} />
                  </button>
                  <button
                    type="button"
                    className="btn-ghost danger"
                    aria-label={`Hapus ${a.title}`}
                    onClick={() =>
                      setConfirmDelete({
                        title: "Hapus agenda?",
                        text: `Agenda “${a.title}” akan dihapus.`,
                        run: async () => {
                          const res = await api.agenda.remove(a.id);
                          if (!res.ok) setErr(res.error);
                          else {
                            await load();
                            onToast?.("Agenda dihapus");
                          }
                        },
                      })
                    }
                  >
                    <TrashIcon size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Modal Edit User */}
      {editingUser && (
        <div className="modal-bg" onClick={() => setEditingUser(null)}>
          <form
            className="modal ann-modal mg-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Ubah akun pengguna"
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveEditUser}
          >
            <h3>Ubah akun pengguna</h3>
            <div className="form-grid two">
              <div className="form-field">
                <label htmlFor="eu-name">Nama</label>
                <input
                  id="eu-name"
                  className="input"
                  required
                  value={editUserName}
                  onChange={(e) => setEditUserName(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="eu-email">Email</label>
                <input
                  id="eu-email"
                  type="email"
                  className="input"
                  required
                  value={editUserEmail}
                  onChange={(e) => setEditUserEmail(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="eu-nrp">NRP</label>
                <input
                  id="eu-nrp"
                  className="input"
                  value={editUserNrp}
                  onChange={(e) => setEditUserNrp(e.target.value)}
                />
              </div>
              <div className="form-field" style={{ justifyContent: "end" }}>
                <label className="ann-check">
                  <input
                    type="checkbox"
                    checked={editUserActive}
                    disabled={editingUser.id === currentUser?.id}
                    onChange={(e) => setEditUserActive(e.target.checked)}
                  />
                  Akun aktif
                </label>
              </div>
              <div className="form-field wide">
                <span style={{ fontSize: "var(--fs-sm)", fontWeight: 500, color: "var(--ink-2)" }}>
                  Role
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-3)", marginTop: 4 }}>
                  {availableRoles.map((r) => (
                    <label key={r} className="ann-check">
                      <input
                        type="checkbox"
                        checked={editUserRoles.includes(r)}
                        onChange={() => toggleEditRole(r)}
                      />
                      {r}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setEditingUser(null)}>
                Batal
              </button>
              <button type="submit" className="btn btn-solid" disabled={busy}>
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Edit Agenda */}
      {editingAgenda && (
        <div className="modal-bg" onClick={() => setEditingAgenda(null)}>
          <form
            className="modal ann-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Ubah agenda"
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveEditAgenda}
          >
            <h3>Ubah agenda</h3>
            <div className="form-field">
              <label htmlFor="ea-title">Judul</label>
              <input
                id="ea-title"
                className="input"
                required
                value={editAgendaTitle}
                onChange={(e) => setEditAgendaTitle(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ea-start">Tanggal & waktu (WIB)</label>
              <input
                id="ea-start"
                type="datetime-local"
                className="input"
                required
                value={editAgendaStart}
                onChange={(e) => setEditAgendaStart(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ea-loc">Lokasi</label>
              <input
                id="ea-loc"
                className="input"
                value={editAgendaLocation}
                onChange={(e) => setEditAgendaLocation(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="ea-desc">Keterangan</label>
              <input
                id="ea-desc"
                className="input"
                value={editAgendaDesc}
                onChange={(e) => setEditAgendaDesc(e.target.value)}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setEditingAgenda(null)}>
                Batal
              </button>
              <button type="submit" className="btn btn-solid" disabled={busy}>
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {confirmDelete && (
        <div className="modal-bg" onClick={() => setConfirmDelete(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={confirmDelete.title}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>{confirmDelete.title}</h3>
            <p className="modal-text">{confirmDelete.text}</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setConfirmDelete(null)} autoFocus>
                Batal
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={async () => {
                  const fn = confirmDelete.run;
                  setConfirmDelete(null);
                  await fn();
                }}
              >
                Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}