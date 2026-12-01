"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import AppShell from "../../components/AppShell";
import { ArrowLeftIcon, CameraIcon, CheckIcon, EditIcon, IdIcon, UserOutlineIcon } from "../../components/icons";
import { useSession } from "../../components/Providers";
import { DateLine, PageTitle, SectionTitle } from "../../components/ui";
import { api, type ClassInfoDto, type ProfileDto } from "../../lib/api-client";
import { getClassRoleLabel } from "../../lib/kelas";
import { STUDY_PROGRAM, type ProfileForm } from "../../lib/profile";

function ReadonlyField({ name, label, value, hint }: { name: string; label: string; value: string; hint?: string }) {
  const hintId = `${name}-hint`;
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        className="input"
        value={value}
        disabled
        readOnly
        aria-describedby={hint ? hintId : undefined}
      />
      {hint && (
        <p className="field-hint" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}

/** Resize gambar ke data URL kecil agar aman disimpan di SQLite */
function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Gambar tidak valid"));
      img.onload = () => {
        const max = 256;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas tidak tersedia"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/** Halaman edit profil (tersimpan permanen ke database) */
export default function EditProfilPage() {
  const router = useRouter();
  const { refresh } = useSession();

  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [classInfo, setClassInfo] = useState<ClassInfoDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);

  const [form, setForm] = useState<ProfileForm>({
    nickname: "",
    phone: "",
    address: "",
    hobby: "",
    organization: "",
    languages: "",
    social: "",
  });

  useEffect(() => {
    let active = true;
    void api.profile.get().then((res) => {
      if (!active) return;
      if (res.ok) {
        const p = res.data.profile;
        setProfile(p);
        setClassInfo(res.data.classInfo);
        setPhoto(p.avatarUrl);
        setForm({
          nickname: p.nickname || "",
          phone: p.phone || "",
          address: p.address || "",
          hobby: p.hobby || "",
          organization: p.organization || "",
          languages: p.languages || "",
          social: p.social || "",
        });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!saved) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSaved(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saved]);

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setError("");
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setPhoto(dataUrl);
    } catch {
      setError("Gagal memproses gambar.");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await api.profile.update({
      nickname: form.nickname.trim() || null,
      avatarUrl: photo ?? null,
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
      hobby: form.hobby.trim() || null,
      organization: form.organization.trim() || null,
      languages: form.languages.trim() || null,
      social: form.social.trim() || null,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan perubahan");
      return;
    }
    await refresh();
    setSaved(true);
  };

  if (loading || !profile) {
    return (
      <AppShell>
        <DateLine />
        <PageTitle icon={<EditIcon size={24} />}>Edit profil</PageTitle>
        <p className="empty">Memuat profil...</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <DateLine />

      <div className="page-head">
        <Link href="/profil" className="icon-back" aria-label="Kembali ke profil">
          <ArrowLeftIcon size={22} />
        </Link>
        <PageTitle icon={<EditIcon size={24} />}>Edit profil</PageTitle>
      </div>

      <form onSubmit={submit} noValidate>
        {error && (
          <p className="field-error" role="alert" style={{ marginBottom: "var(--sp-3)" }}>
            {error}
          </p>
        )}

        <div className="card prof-hero" style={{ marginBottom: "var(--sp-4)" }}>
          <div className="avatar">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photo ? <img src={photo} alt="Foto profil" /> : <span aria-hidden>{profile.name.charAt(0)}</span>}
          </div>
          <div className="who">
            <h2>{profile.name}</h2>
            <div className="sub">Foto profil akan tersimpan ke akunmu.</div>
          </div>
          <div className="act-row">
            <label className="btn btn-outline file-btn">
              <CameraIcon size={18} />
              Ganti foto
              <input type="file" accept="image/*" onChange={onPhoto} aria-label="Pilih foto profil" />
            </label>
          </div>
        </div>

        <section className="card prof-card" aria-labelledby="edit-pribadi" style={{ marginBottom: "var(--sp-4)" }}>
          <SectionTitle>
            <UserOutlineIcon size={20} />
            <span id="edit-pribadi">Data pribadi & kontak</span>
          </SectionTitle>
          <div className="form-grid two">
            <div className="form-field">
              <label htmlFor="nickname">Nama panggilan</label>
              <input
                id="nickname"
                className="input"
                value={form.nickname}
                onChange={(e) => setForm({ ...form, nickname: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="phone">Nomor telepon</label>
              <input
                id="phone"
                className="input"
                placeholder="+62 812 ..."
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-field wide">
              <label htmlFor="address">Alamat</label>
              <input
                id="address"
                className="input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="hobby">Hobi</label>
              <input
                id="hobby"
                className="input"
                value={form.hobby}
                onChange={(e) => setForm({ ...form, hobby: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="organization">Organisasi</label>
              <input
                id="organization"
                className="input"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="languages">Bahasa</label>
              <input
                id="languages"
                className="input"
                value={form.languages}
                onChange={(e) => setForm({ ...form, languages: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="social">Media sosial</label>
              <input
                id="social"
                className="input"
                value={form.social}
                onChange={(e) => setForm({ ...form, social: e.target.value })}
              />
            </div>
          </div>
        </section>

        <section className="card prof-card" aria-labelledby="edit-akademik">
          <SectionTitle>
            <IdIcon size={20} />
            <span id="edit-akademik">Data akademik</span>
          </SectionTitle>
          <div className="form-grid two">
            <ReadonlyField name="nama" label="Nama lengkap" value={profile.name} hint="Diubah lewat administrator." />
            <ReadonlyField name="nrp" label="NRP" value={profile.nrp || "—"} />
            <ReadonlyField name="kelas" label="Kelas" value={classInfo?.name ?? "TRI B 2026"} />
            <ReadonlyField name="peran" label="Peran di kelas" value={getClassRoleLabel(profile.roles)} />
            <ReadonlyField name="prodi" label="Program studi" value={profile.studyProgram || STUDY_PROGRAM} />
          </div>
        </section>

        <div className="form-actions">
          <Link href="/profil" className="btn btn-outline">
            Batal
          </Link>
          <button type="submit" className="btn btn-solid" disabled={busy}>
            <CheckIcon size={18} />
            {busy ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </div>
      </form>

      {saved && (
        <div className="modal-bg" onClick={() => setSaved(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Profil diperbarui"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Profil diperbarui</h3>
            <p className="modal-text">Perubahan profil kamu telah tersimpan ke database.</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setSaved(false)}>
                Lanjut mengedit
              </button>
              <button className="btn btn-solid" onClick={() => router.push("/profil")}>
                Ke profil
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
