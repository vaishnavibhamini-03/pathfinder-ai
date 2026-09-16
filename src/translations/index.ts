import { en, type TranslationKey } from "./en";
import { te } from "./te";

export type Language = "en" | "te";

export const languages: { code: Language; label: string }[] = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
];

export const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  en,
  te,
};

export type { TranslationKey };
