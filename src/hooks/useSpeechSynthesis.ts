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

  const stop = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.cancel();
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
        }

        utterance.onstart = () => {
          setIsSpeaking(true);
          setCurrentMessageId(messageId);
        };

        utterance.onend = () => {
          setIsSpeaking(false);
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
    },
    [speak]
  );

  return {
    isSpeaking,
    currentMessageId,
    isSupported,
    hasVoice,
    error,
    speak,
    stop,
    replay,
  };
}
