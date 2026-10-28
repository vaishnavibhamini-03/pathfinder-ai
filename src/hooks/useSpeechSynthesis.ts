<<<<<<< Updated upstream
import { useState, useRef, useEffect, useCallback } from "react";

interface UseSpeechSynthesisOptions {
  language?: "en" | "te";
}

export function useSpeechSynthesis(options?: UseSpeechSynthesisOptions) {
  const language = options?.language || "en";
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentMessageId, setCurrentMessageId] = useState<string | null>(null);
  const [hasVoice, setHasVoice] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lastTextRef = useRef<string>("");
  const lastIdRef = useRef<string | null>(null);

  const isSupported =
    typeof window !== "undefined" &&
    typeof window.speechSynthesis !== "undefined" &&
    typeof SpeechSynthesisUtterance !== "undefined";

  const targetLang = language === "te" ? "te-IN" : "en-IN";

  // Clean up on unmount or navigation
  useEffect(() => {
    return () => {
      if (isSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
    };
  }, [isSupported]);

  // Cancel speaking when language changes
  useEffect(() => {
    if (isSupported && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setCurrentMessageId(null);
    }
  }, [language, isSupported]);

=======
import { useState, useEffect, useRef, useCallback } from "react";
import type { Language } from "@/translations";

export type SpeechSynthesisStatus = "ready" | "speaking" | "error" | "unsupported";

export interface UseSpeechSynthesisProps {
  language: Language;
}

export interface UseSpeechSynthesisReturn {
  isSupported: boolean;
  status: SpeechSynthesisStatus;
  isSpeaking: boolean;
  speakingId: string | null;
  errorId: string | null;
  errorMessage: string | null;
  hasVoiceForLanguage: boolean;
  selectedVoiceName: string | null;
  availableVoices: SpeechSynthesisVoice[];
  speak: (text: string, id: string) => void;
  stop: () => void;
  replay: (text: string, id: string) => void;
}

/**
 * Native Browser Text-to-Speech (TTS) hook using window.speechSynthesis
 * and SpeechSynthesisUtterance. Supports en-IN and te-IN locales,
 * handles asynchronous voice loading, prevents overlapping speech,
 * tracks active and error states, and cleans up on navigation/unmount.
 */
export function useSpeechSynthesis({
  language,
}: UseSpeechSynthesisProps): UseSpeechSynthesisReturn {
  const isSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const targetLang = language === "te" ? "te-IN" : "en-IN";
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load and cache voices, including handling delayed async voice loading
  const loadVoices = useCallback(() => {
    if (!isSupported) return;
    try {
      const voiceList = window.speechSynthesis.getVoices() || [];
      if (voiceList.length > 0) {
        setVoices(voiceList);
      }
    } catch {
      // ignore
    }
  }, [isSupported]);

  // Handle voiceschanged events and initial delays
  useEffect(() => {
    if (!isSupported) return;

    loadVoices();

    const synth = window.speechSynthesis;
    if (synth.addEventListener) {
      synth.addEventListener("voiceschanged", loadVoices);
    } else {
      synth.onvoiceschanged = loadVoices;
    }

    // Secondary and tertiary checks for browsers with lazy voice population
    const timer1 = setTimeout(loadVoices, 100);
    const timer2 = setTimeout(loadVoices, 500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      if (synth.removeEventListener) {
        synth.removeEventListener("voiceschanged", loadVoices);
      } else {
        synth.onvoiceschanged = null;
      }
    };
  }, [isSupported, loadVoices]);

  // Find suitable voice for target language
  const findMatchingVoice = useCallback(
    (lang: "en-IN" | "te-IN"): SpeechSynthesisVoice | null => {
      if (voices.length === 0) return null;

      const normalized = lang.toLowerCase();
      if (lang === "te-IN") {
        // Look for exact te-in, te_in, any te-* prefix, or voice name containing 'telugu'
        return (
          voices.find((v) => {
            const vLang = v.lang.toLowerCase().replace("_", "-");
            return vLang === "te-in" || vLang === "te";
          }) ||
          voices.find((v) => v.lang.toLowerCase().startsWith("te")) ||
          voices.find((v) => v.name.toLowerCase().includes("telugu")) ||
          null
        );
      }

      // English (India) priority: exact en-in, name containing 'india', or general en-*
      return (
        voices.find((v) => {
          const vLang = v.lang.toLowerCase().replace("_", "-");
          return vLang === "en-in";
        }) ||
        voices.find((v) => v.lang.toLowerCase().startsWith("en") && v.name.toLowerCase().includes("india")) ||
        voices.find((v) => v.lang.toLowerCase().startsWith("en")) ||
        null
      );
    },
    [voices]
  );

  const matchingVoice = findMatchingVoice(targetLang);
  const hasVoiceForLanguage = Boolean(matchingVoice);
  const selectedVoiceName = matchingVoice ? matchingVoice.name : null;

  // Stop any active speech and cancel ongoing utterances
>>>>>>> Stashed changes
  const stop = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.cancel();
<<<<<<< Updated upstream
    } catch {}
    setIsSpeaking(false);
    setCurrentMessageId(null);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, messageId: string) => {
      if (!isSupported) {
        setError("Text-to-speech is not supported in this browser.");
        return;
      }

      setError(null);
      stop();

      lastTextRef.current = text;
      lastIdRef.current = messageId;

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = targetLang;

        // Try to pick a native voice if available
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          const match =
            voices.find((v) => v.lang === targetLang) ||
            voices.find((v) => v.lang.startsWith(language)) ||
            voices.find((v) => v.default);
          if (match) {
            utterance.voice = match;
            setHasVoice(true);
          } else {
            setHasVoice(false);
          }
=======
    } catch {
      // ignore
    }
    setIsSpeaking(false);
    setSpeakingId(null);
    activeUtteranceRef.current = null;
  }, [isSupported]);

  // Speak the given text with a message ID to track active message
  const speak = useCallback(
    (text: string, id: string) => {
      if (!isSupported) return;
      const cleanText = text.trim();
      if (!cleanText) return;

      // Cancel any ongoing speech to prevent overlapping utterances
      stop();

      // Clear previous error state for this action
      setErrorId(null);
      setErrorMessage(null);

      try {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = targetLang;
        // Sensible, clear conversational pace and pitch
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        const voice = findMatchingVoice(targetLang);
        if (voice) {
          utterance.voice = voice;
>>>>>>> Stashed changes
        }

        utterance.onstart = () => {
          setIsSpeaking(true);
<<<<<<< Updated upstream
          setCurrentMessageId(messageId);
=======
          setSpeakingId(id);
          setErrorId(null);
          setErrorMessage(null);
>>>>>>> Stashed changes
        };

        utterance.onend = () => {
          setIsSpeaking(false);
<<<<<<< Updated upstream
          setCurrentMessageId(null);
        };

        utterance.onerror = (ev) => {
          setIsSpeaking(false);
          setCurrentMessageId(null);
          // If error is not canceled or interrupted, record it
          if (ev.error !== "canceled" && ev.error !== "interrupted") {
            setError(`Speech synthesis error: ${ev.error}`);
          }
        };

        window.speechSynthesis.speak(utterance);
      } catch (err: unknown) {
        setIsSpeaking(false);
        setCurrentMessageId(null);
        const errStr = err instanceof Error ? err.message : String(err);
        setError(`Failed to play speech: ${errStr}`);
      }
    },
    [isSupported, stop, targetLang, language]
  );

  const replay = useCallback(
    (text?: string, messageId?: string) => {
      const t = text || lastTextRef.current;
      const id = messageId || lastIdRef.current || `msg-${Date.now()}`;
      if (t) {
        speak(t, id);
      }
=======
          setSpeakingId(null);
          activeUtteranceRef.current = null;
        };

        utterance.onerror = (event) => {
          // 'canceled' or 'interrupted' is expected when stopping/replaying
          if (event.error !== "canceled" && event.error !== "interrupted") {
            console.warn("SpeechSynthesis error:", event.error);
            setErrorId(id);
            setErrorMessage(event.error || "synthesis-failed");
          }
          setIsSpeaking(false);
          setSpeakingId(null);
          activeUtteranceRef.current = null;
        };

        // Retain reference to prevent GC cutting speech short in Chromium
        activeUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn("Failed to invoke window.speechSynthesis.speak:", err);
        setErrorId(id);
        setErrorMessage("invocation-error");
        setIsSpeaking(false);
        setSpeakingId(null);
        activeUtteranceRef.current = null;
      }
    },
    [isSupported, stop, targetLang, findMatchingVoice]
  );

  // Replay speech from the beginning
  const replay = useCallback(
    (text: string, id: string) => {
      speak(text, id);
>>>>>>> Stashed changes
    },
    [speak]
  );

<<<<<<< Updated upstream
  return {
    isSpeaking,
    currentMessageId,
    isSupported,
    hasVoice,
    error,
=======
  // Cancel speech on unmount, when language changes, or when page navigates
  useEffect(() => {
    stop();

    const handlePageExit = () => {
      stop();
    };

    window.addEventListener("pagehide", handlePageExit);
    window.addEventListener("beforeunload", handlePageExit);

    return () => {
      window.removeEventListener("pagehide", handlePageExit);
      window.removeEventListener("beforeunload", handlePageExit);
      stop();
    };
  }, [language, stop]);

  const status: SpeechSynthesisStatus = !isSupported
    ? "unsupported"
    : errorId
    ? "error"
    : isSpeaking
    ? "speaking"
    : "ready";

  return {
    isSupported,
    status,
    isSpeaking,
    speakingId,
    errorId,
    errorMessage,
    hasVoiceForLanguage,
    selectedVoiceName,
    availableVoices: voices,
>>>>>>> Stashed changes
    speak,
    stop,
    replay,
  };
}
