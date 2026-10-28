import { en, type TranslationKey } from "./en";
import { te } from "./te";

export type Language = "en" | "te";

export const supportedLanguages: { code: Language; name: string; nativeName: string }[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు" },
];

export const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  en,
  te: { ...en, ...te } as Record<TranslationKey, string>,
};

export type { TranslationKey };
