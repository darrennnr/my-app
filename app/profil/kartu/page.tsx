"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppShell from "../../components/AppShell";
import { ArrowLeftIcon, CapIcon, IdIcon, PrinterIcon } from "../../components/icons";
import { DateLine, PageTitle } from "../../components/ui";
import { api, type ClassInfoDto, type ProfileDto } from "../../lib/api-client";
import { getClassRoleLabel } from "../../lib/kelas";
import { STUDY_PROGRAM, VALID_THRU } from "../../lib/profile";

/** Kartu identitas mahasiswa digital yang siap dicetak */
export default function KartuMahasiswaPage() {
  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [classInfo, setClassInfo] = useState<ClassInfoDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void api.profile.get().then((res) => {
      if (!active) return;
      if (res.ok) {
        setProfile(res.data.profile);
        setClassInfo(res.data.classInfo);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading || !profile) {
    return (
      <AppShell>
        <DateLine />
        <p className="empty">Memuat kartu mahasiswa...</p>
      </AppShell>
    );
  }

  const className = classInfo?.name ?? "TRI B 2026";
  const prodi = profile.studyProgram || STUDY_PROGRAM;
  const nrp = profile.nrp || "—";

  return (
    <AppShell>
      <DateLine />

      <div className="page-head no-print">
        <Link href="/profil" className="icon-back" aria-label="Kembali ke profil">
          <ArrowLeftIcon size={22} />
        </Link>
        <PageTitle icon={<IdIcon size={24} />}>Kartu mahasiswa</PageTitle>
      </div>

      <div className="idc-wrap">
        <article className="card id-card" aria-label="Kartu Tanda Mahasiswa">
          <div className="id-head">
            <CapIcon size={34} />
            <div>
              <div className="t">KARTU TANDA MAHASISWA</div>
              <div className="s">
                Portal Akademik · {className} · {classInfo?.academicYear ?? "2026/2027"}
              </div>
            </div>
          </div>

          <div className="id-body">
            <div className="id-photo">
              {profile.avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "var(--r-md)" }}
                />
              ) : (
                <span aria-hidden>{profile.name.charAt(0)}</span>
              )}
            </div>

            <div className="id-info">
              <div className="nm">{profile.name}</div>
              <div className="id-field">
                <div className="k">NRP</div>
                <div className="v">{nrp}</div>
              </div>
              <div className="id-field">
                <div className="k">Program Studi</div>
                <div className="v">{prodi}</div>
              </div>
              <div className="id-field">
                <div className="k">Peran / Status</div>
                <div className="v">{getClassRoleLabel(profile.roles)} · Aktif</div>
              </div>
            </div>
          </div>

          <div className="id-foot">
            <div>
              <div className="k" style={{ fontSize: "var(--fs-2xs)", color: "var(--muted)" }}>
                Berlaku hingga
              </div>
              <div className="v" style={{ fontSize: "var(--fs-sm)", fontWeight: 500 }}>
                {VALID_THRU}
              </div>
            </div>

            <svg className="id-qr" viewBox="0 0 32 32" aria-label={`Kode verifikasi ${nrp}`}>
              <rect width="32" height="32" fill="none" />
              <path
                fill="currentColor"
                d="M2 2h10v10H2zm2 2v6h6V4zm2 2h2v2H6zm14-4h10v10H20zm2 2v6h6V4zm2 2h2v2h-2zM2 20h10v10H2zm2 2v6h6v-6zm2 2h2v2H6zm8-10h4v2h-4zm4 2h2v4h-2zm-4 4h2v2h-2zm6-6h2v2h-2zm2 2h4v2h-4zm0 4h2v4h-2zm-4 2h2v4h-2zm2 4h6v2h-6zm4-4h2v2h-2zm-10 4h4v2h-4zm4 2h2v4h-2zm-4 2h2v2h-2z"
              />
            </svg>
          </div>
        </article>

        <p className="id-note no-print">
          Gunakan tombol cetak di bawah untuk mencetak atau menyimpan kartu ini sebagai PDF.
        </p>

        <div className="act-row no-print">
          <button type="button" className="btn btn-solid" onClick={() => window.print()}>
            <PrinterIcon size={18} />
            Cetak kartu
          </button>
          <Link href="/profil" className="btn btn-outline">
            Kembali ke profil
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
