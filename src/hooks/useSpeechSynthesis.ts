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
  currentMessageId: string | null;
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

      if (lang === "te-IN") {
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
  const stop = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {}
    setIsSpeaking(false);
    setSpeakingId(null);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, id: string) => {
      if (!isSupported) {
        setErrorId(id);
        setErrorMessage("Text-to-speech is not supported in this browser.");
        return;
      }

      setErrorId(null);
      setErrorMessage(null);
      stop();

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = targetLang;

        const match = findMatchingVoice(targetLang);
        if (match) {
          utterance.voice = match;
        }

        utterance.onstart = () => {
          setIsSpeaking(true);
          setSpeakingId(id);
          setErrorId(null);
          setErrorMessage(null);
        };

        utterance.onend = () => {
          setIsSpeaking(false);
          setSpeakingId(null);
          activeUtteranceRef.current = null;
        };

        utterance.onerror = (event) => {
          if (event.error !== "canceled" && event.error !== "interrupted") {
            console.warn("SpeechSynthesis error:", event.error);
            setErrorId(id);
            setErrorMessage(event.error || "synthesis-failed");
          }
          setIsSpeaking(false);
          setSpeakingId(null);
          activeUtteranceRef.current = null;
        };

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
    },
    [speak]
  );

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
    currentMessageId: speakingId,
    errorId,
    errorMessage,
    hasVoiceForLanguage,
    selectedVoiceName,
    availableVoices: voices,
    speak,
    stop,
    replay,
  };
}
