import type { TranslationKey } from "@/translations";

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const MOBILE = /^(\+91[\s-]?)?[6-9]\d{9}$/;

export function isValidIdentifier(value: string) {
  const v = value.trim();
  return EMAIL.test(v) || MOBILE.test(v.replace(/[\s-]/g, ""));
}

export function validateIdentifier(value: string): TranslationKey | null {
  if (!value.trim()) return "err.identifier.required";
  if (!isValidIdentifier(value)) return "err.identifier.invalid";
  return null;
}

export function validateFullName(value: string): TranslationKey | null {
  if (value.trim().length < 2) return "err.name.required";
  return null;
}

export function validateNewPassword(value: string): TranslationKey | null {
  if (!value) return "err.password.required";
  if (value.length < 8 || !/[A-Za-z]/.test(value) || !/\d/.test(value)) return "err.password.weak";
  return null;
}

export function validateMatch(a: string, b: string): TranslationKey | null {
  if (a !== b) return "err.password.mismatch";
  return null;
}
