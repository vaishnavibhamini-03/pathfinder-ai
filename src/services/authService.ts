/**
 * TEMPORARY MOCK AUTH SERVICE
 * ---------------------------------------------------------------------------
 * This module is the ONLY place that talks to the "auth backend".
 * Everything here is a frontend mock stored in localStorage so the interface
 * can be demonstrated without a backend. When Supabase Auth is connected,
 * replace the bodies of the exported functions below — the UI must not change.
 *
 * Future user shape: { id, full_name, identifier, preferred_language, created_at }
 */

import { trackAnalyticsEvent } from "./adminService";

export type AuthUser = {
  id: string;
  full_name: string;
  identifier: string;
  preferred_language: string;
  created_at: string;
  role?: "admin" | "student" | "counselor";
};

export type AuthResult<T = AuthUser> = { ok: true; data: T } | { ok: false; code: AuthErrorCode };

export type AuthErrorCode =
  | "invalid_credentials"
  | "account_exists"
  | "account_missing"
  | "invalid_otp"
  | "unknown";

const SESSION_KEY = "lifepath-auth-session";
const USERS_KEY = "lifepath-auth-users"; // MOCK ONLY — replaced by Supabase Auth later
const OTP_KEY = "lifepath-auth-otp"; // MOCK ONLY — a real OTP is never held on the client

type StoredUser = AuthUser & { secret: string };

const delay = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readUsers(): StoredUser[] {
  return read<StoredUser[]>(USERS_KEY) ?? [];
}

export function normalizeIdentifier(identifier: string) {
  return identifier.trim().toLowerCase().replace(/^\+91/, "").replace(/\s|-/g, "");
}

function publicUser(user: StoredUser): AuthUser {
  const { secret: _secret, ...rest } = user;
  return rest;
}

export function getCurrentUser(): AuthUser | null {
  return read<AuthUser>(SESSION_KEY);
}

export async function registerUser(input: {
  fullName: string;
  identifier: string;
  password: string;
  preferredLanguage: string;
}): Promise<AuthResult> {
  await delay();
  const users = readUsers();
  const identifier = normalizeIdentifier(input.identifier);
  if (users.some((u) => u.identifier === identifier)) return { ok: false, code: "account_exists" };

  const user: StoredUser = {
    id: crypto.randomUUID(),
    full_name: input.fullName.trim(),
    identifier,
    preferred_language: input.preferredLanguage,
    created_at: new Date().toISOString(),
    secret: input.password,
  };
  write(USERS_KEY, [...users, user]);
  write(SESSION_KEY, publicUser(user));
  try {
    void trackAnalyticsEvent({
      event_name: "user_registered",
      userId: user.id,
    });
  } catch {}
  return { ok: true, data: publicUser(user) };
}

export async function loginUser(input: {
  identifier: string;
  password: string;
}): Promise<AuthResult> {
  await delay();
  const identifier = normalizeIdentifier(input.identifier);
  const users = readUsers();
  const existing = users.find((u) => u.identifier === identifier);

  if (existing) {
    if (existing.secret !== input.password) return { ok: false, code: "invalid_credentials" };
    write(SESSION_KEY, publicUser(existing));
    return { ok: true, data: publicUser(existing) };
  }

  // MOCK: no account yet in this browser — create a demo session so the
  // interface can be reviewed end to end. Supabase will reject instead.
  const guest: AuthUser = {
    id: crypto.randomUUID(),
    full_name: identifier.includes("@") ? (identifier.split("@")[0] ?? identifier) : identifier,
    identifier,
    preferred_language: "en",
    created_at: new Date().toISOString(),
  };
  write(SESSION_KEY, guest);
  return { ok: true, data: guest };
}

export async function logoutUser(): Promise<void> {
  await delay(150);
  if (typeof window !== "undefined") window.localStorage.removeItem(SESSION_KEY);
}

export async function sendPasswordResetOTP(identifier: string): Promise<AuthResult<null>> {
  await delay();
  // MOCK: a six-digit code is generated locally and never shown in the UI.
  const code = String(Math.floor(100000 + Math.random() * 900000));
  write(OTP_KEY, { identifier: normalizeIdentifier(identifier), code });
  return { ok: true, data: null };
}

export async function verifyOTP(identifier: string, code: string): Promise<AuthResult<null>> {
  await delay();
  const stored = read<{ identifier: string; code: string }>(OTP_KEY);
  if (!stored || stored.identifier !== normalizeIdentifier(identifier)) {
    return { ok: false, code: "invalid_otp" };
  }
  // MOCK: any well-formed six-digit code is accepted for the demo flow.
  if (!/^\d{6}$/.test(code)) return { ok: false, code: "invalid_otp" };
  return { ok: true, data: null };
}

export async function resetPassword(identifier: string, password: string): Promise<AuthResult<null>> {
  await delay();
  const id = normalizeIdentifier(identifier);
  const users = readUsers();
  const next = users.map((u) => (u.identifier === id ? { ...u, secret: password } : u));
  write(USERS_KEY, next);
  if (typeof window !== "undefined") window.localStorage.removeItem(OTP_KEY);
  return { ok: true, data: null };
}
