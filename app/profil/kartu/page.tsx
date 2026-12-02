"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import AppShell from "../../components/AppShell";
import { ArrowLeftIcon, CapIcon, IdIcon, PrinterIcon } from "../../components/icons";
import { DateLine, PageTitle } from "../../components/ui";
import { api, type ClassInfoDto, type ProfileDto } from "../../lib/api-client";
import { getClassRoleLabel } from "../../lib/kelas";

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

  const className = classInfo?.name ?? "—";
  const prodi = profile.studyProgram || "—";
  const nrp = profile.nrp || "—";
  const qrValue = profile.nrp
    ? `PORTAL-AKADEMIK|NRP:${profile.nrp}|NAMA:${profile.name}`
    : `PORTAL-AKADEMIK|EMAIL:${profile.email}|NAMA:${profile.name}`;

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
                Portal Akademik · {className} · {classInfo?.academicYear ?? "—"}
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
                <div className="v">
                  {getClassRoleLabel(profile.roles)} · {profile.isActive ? "Aktif" : "Nonaktif"}
                </div>
              </div>
            </div>
          </div>

          <div className="id-foot">
            <div>
              <div className="k" style={{ fontSize: "var(--fs-2xs)", color: "var(--muted)" }}>
                Tahun akademik
              </div>
              <div className="v" style={{ fontSize: "var(--fs-sm)", fontWeight: 500 }}>
                {classInfo?.academicYear ?? "—"}
              </div>
            </div>

            <QRCodeSVG
              className="id-qr"
              value={qrValue}
              size={84}
              level="M"
              bgColor="transparent"
              fgColor="currentColor"
              aria-label={`Kode verifikasi ${nrp}`}
            />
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
