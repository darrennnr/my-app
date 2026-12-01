import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./db";

export const COOKIE_NAME = "portal_session";

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    throw new Error("SESSION_SECRET must be set (min 16 chars)");
  }
  return new TextEncoder().encode(s);
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  nickname: string | null;
  nrp: string | null;
  avatarUrl: string | null;
  mustChangePassword: boolean;
  tokenVersion: number;
  roles: string[];
  permissions: string[];
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

// Hash bcrypt dummy untuk menjaga waktu respons konstan ketika user tidak ditemukan
export const DUMMY_BCRYPT_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO6v7bS9p4Y0f9Z9p4Y0f9Z9p4Y0f9Z9.";

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
    nrp: user.nrp,
    ver: user.tokenVersion,
    roles: user.roles,
    permissions: user.permissions,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/** Verifikasi tanda tangan JWT saja (dipakai juga oleh proxy) */
export async function verifySessionJwt(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Ambil sesi aktif dan validasi ulang terhadap database (isActive, tokenVersion, roles) */
export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionJwt(token);
  if (!payload?.sub) return null;

  const session = await loadUserSession(payload.sub);
  if (!session) return null;

  const tokenVer = typeof payload.ver === "number" ? payload.ver : 0;
  if (session.tokenVersion !== tokenVer) {
    return null;
  }

  return session;
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new AuthError("Unauthorized", 401);
  return session;
}

export async function requirePermission(code: string | string[]) {
  const session = await requireSession();
  const needed = Array.isArray(code) ? code : [code];
  const has = needed.some(
    (c) => session.permissions.includes(c) || session.roles.includes("ADMIN")
  );
  if (!has) throw new AuthError("Forbidden", 403);
  return session;
}

export async function requireRole(role: string | string[]) {
  const session = await requireSession();
  const needed = Array.isArray(role) ? role : [role];
  const has = needed.some(
    (r) => session.roles.includes(r) || session.roles.includes("ADMIN")
  );
  if (!has) throw new AuthError("Forbidden", 403);
  return session;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

/** Load full active user with roles + permissions from DB */
export async function loadUserSession(userId: string): Promise<SessionUser | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          role: {
            include: {
              permissions: { include: { permission: true } },
            },
          },
        },
      },
    },
  });
  if (!user || !user.isActive) return null;

  const roles = user.roles.map((ur) => ur.role.name);
  const permSet = new Set<string>();
  for (const ur of user.roles) {
    for (const rp of ur.role.permissions) {
      permSet.add(rp.permission.code);
    }
  }
  if (roles.includes("ADMIN")) {
    const all = await prisma.permission.findMany();
    all.forEach((p) => permSet.add(p.code));
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    nickname: user.nickname,
    nrp: user.nrp,
    avatarUrl: user.avatarUrl,
    mustChangePassword: user.mustChangePassword,
    tokenVersion: user.tokenVersion,
    roles,
    permissions: Array.from(permSet),
  };
}

/* ---------- Rate limiter sederhana (in-memory sliding window) ---------- */
type RateBucket = { count: number; resetAt: number };
const rateStore = new Map<string, RateBucket>();

export function checkRateLimit(key: string, maxAttempts = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const current = rateStore.get(key);
  if (!current || current.resetAt <= now) {
    rateStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (current.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimit(key: string) {
  rateStore.delete(key);
}
