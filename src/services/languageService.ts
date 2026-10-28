import { type Language } from "@/translations";

/**
 * Service stub for future AI language processing.
 * This will be expanded in Module 4 (Voice) and Module 6 (Conversational AI).
 */
class LanguageService {
  /**
   * Placeholder for future AI translation.
   * For Module 3, the UI uses the centralized dictionary (en.ts, te.ts) instead of live translation.
   */
  async translateText(text: string, targetLanguage: Language): Promise<string> {
    // TODO: Implement external/local AI translation in future modules.
    return text;
  }

  /**
   * Placeholder for future language detection.
   */
  async detectLanguage(text: string): Promise<Language> {
    // TODO: Implement detection
    return "en";
  }

  /**
   * Normalizes a string to a supported language code.
   */
  normalizeLanguage(langString: string): Language {
    const normalized = langString.toLowerCase().trim();
    if (normalized.startsWith("te")) return "te";
    return "en"; // Default fallback
  }

  /**
   * Utility for formatting a structured AI response with language metadata.
   * Module 6 conversational AI will use this structure.
   */
  getLocalizedResponse(text: string, language: Language) {
    return {
      language,
      text,
    };
  }
}

export const languageService = new LanguageService();
