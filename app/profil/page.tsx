"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import { EditIcon, IdIcon, MailIcon, MapPinIcon, PhoneIcon, UserIcon, UserOutlineIcon } from "../components/icons";
import { Chip, DateLine, PageTitle, SectionTitle } from "../components/ui";
import { api, type ClassInfoDto, type ProfileDto, type RosterStudentDto } from "../lib/api-client";
import { ROLE_TONE, getClassRoleLabel, sortRoster } from "../lib/kelas";
import { STUDY_PROGRAM } from "../lib/profile";
import { cx } from "../lib/utils";

/** Halaman profil mahasiswa */
export default function ProfilPage() {
  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [classInfo, setClassInfo] = useState<ClassInfoDto | null>(null);
  const [rosterRaw, setRosterRaw] = useState<RosterStudentDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void api.profile.get().then((res) => {
      if (!active) return;
      if (res.ok) {
        setProfile(res.data.profile);
        setClassInfo(res.data.classInfo);
        setRosterRaw(res.data.roster);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const roster = useMemo(() => sortRoster(rosterRaw), [rosterRaw]);

  if (loading || !profile) {
    return (
      <AppShell>
        <DateLine />
        <PageTitle icon={<UserIcon size={24} />}>Profil</PageTitle>
        <p className="empty">Memuat data profil...</p>
      </AppShell>
    );
  }

  const className = classInfo?.name ?? "TRI B 2026";
  const semester = classInfo?.semester ?? "Semester 1";
  const prodi = profile.studyProgram || STUDY_PROGRAM;
  const roleLabel = getClassRoleLabel(profile.roles);

  const academicRows = [
    { k: "NRP", v: profile.nrp || "—" },
    { k: "Nama Lengkap", v: profile.name },
    { k: "Kelas", v: className },
    { k: "Peran di Kelas", v: roleLabel },
    { k: "Program Studi", v: prodi },
    { k: "Fakultas", v: profile.faculty || "Vokasi" },
    { k: "Angkatan", v: profile.batch || "2026" },
    { k: "Semester", v: semester },
    { k: "Dosen Wali", v: profile.advisor || "—" },
  ];

  const personalRows = [
    { icon: <MailIcon size={16} />, k: "Email", v: profile.email },
    { icon: <PhoneIcon size={16} />, k: "Telepon", v: profile.phone || "Belum diisi" },
    { icon: <MapPinIcon size={16} />, k: "Alamat", v: profile.address || "Belum diisi" },
    { k: "Hobi", v: profile.hobby || "Belum diisi" },
    { k: "Organisasi", v: profile.organization || "Belum diisi" },
    { k: "Bahasa", v: profile.languages || "Belum diisi" },
    { k: "Media Sosial", v: profile.social || "Belum diisi" },
  ];

  return (
    <AppShell>
      <DateLine />
      <PageTitle icon={<UserIcon size={24} />}>Profil</PageTitle>

      <div className="card prof-hero">
        <div className="avatar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {profile.avatarUrl ? <img src={profile.avatarUrl} alt={profile.name} /> : <span aria-hidden>{profile.name.charAt(0)}</span>}
        </div>
        <div className="who">
          <h2>{profile.name}</h2>
          <div className="sub">
            {profile.nrp || profile.email} · {className}
          </div>
          <div className="meta-chips">
            <Chip small tone="blue">
              {semester}
            </Chip>
            <Chip small tone="green">
              Status: Aktif
            </Chip>
            <Chip small>{prodi}</Chip>
          </div>
        </div>
        <div className="act-row">
          <Link href="/profil/kartu" className="btn btn-outline">
            <IdIcon size={18} />
            Kartu Mahasiswa
          </Link>
          <Link href="/profil/edit" className="btn btn-solid">
            <EditIcon size={18} />
            Edit Profil
          </Link>
        </div>
      </div>

      <div className="prof-grid">
        <div className="prof-col">
          <div className="card prof-card">
            <SectionTitle>
              <IdIcon size={20} />
              Data mahasiswa
            </SectionTitle>
            {academicRows.map((row) => (
              <div className="info-row" key={row.k}>
                <span className="k">{row.k}</span>
                <span className="v">{row.v}</span>
              </div>
            ))}
          </div>

          <div className="card prof-card">
            <SectionTitle>
              <UserOutlineIcon size={20} />
              Kontak & minat
            </SectionTitle>
            {personalRows.map((row) => (
              <div className="info-row" key={row.k}>
                <span className="k">
                  {row.icon}
                  {row.k}
                </span>
                <span className="v">{row.v}</span>
              </div>
            ))}
          </div>
        </div>

        <section className="card prof-card" aria-labelledby="roster-title">
          <SectionTitle>
            <UserOutlineIcon size={20} />
            <span id="roster-title">Mahasiswa kelas {className}</span>
            <span className="link-more muted">{roster.length} mahasiswa</span>
          </SectionTitle>

          <ul className="roster">
            {roster.map((s, i) => {
              const isMe = s.id === profile.id;
              return (
                <li key={s.id} className={cx("roster-row", isMe && "me")}>
                  <span className="roster-no">{i + 1}</span>
                  <span className="roster-info">
                    <span className="roster-name">
                      {s.name}
                      {isMe && <span className="roster-me"> (Kamu)</span>}
                    </span>
                    <span className="roster-nrp">{s.nrp || "—"}</span>
                  </span>
                  {s.role !== "Anggota" ? (
                    <Chip small tone={ROLE_TONE[s.role]}>
                      {s.role}
                    </Chip>
                  ) : (
                    <span className="roster-member">Anggota</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
