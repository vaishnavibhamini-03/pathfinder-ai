import { useState, useRef, useEffect, useCallback } from "react";

export type SpeechRecognitionState = "idle" | "listening" | "processing" | "error" | "unsupported";

interface UseSpeechRecognitionOptions {
  language: "en" | "te";
  onTranscriptReady?: (transcript: string) => void;
}

// Browser Web Speech API definitions
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function useSpeechRecognition({ language, onTranscriptReady }: UseSpeechRecognitionOptions) {
  const [state, setState] = useState<SpeechRecognitionState>("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [interimText, setInterimText] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isListeningRef = useRef(false);

  const isSupported =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const locale = language === "te" ? "te-IN" : "en-IN";

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current && isListeningRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListeningRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    isListeningRef.current = false;
    setState("idle");
    setInterimText("");
  }, []);

  const startListening = useCallback(() => {
    setErrorMessage(null);
    setInterimText("");

    if (!isSupported) {
      setState("unsupported");
      setErrorMessage("Speech recognition is not supported in this browser. Please type your answer or use Chrome/Edge.");
      return;
    }

    try {
      const SpeechClass = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechClass) {
        setState("unsupported");
        return;
      }

      if (recognitionRef.current && isListeningRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }

      const instance = new SpeechClass();
      instance.continuous = false;
      instance.interimResults = true;
      instance.lang = locale;

      instance.onstart = () => {
        isListeningRef.current = true;
        setState("listening");
      };

      instance.onresult = (event: SpeechRecognitionEventLike) => {
        let finalStr = "";
        let interimStr = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res) {
            const part = res[0]?.transcript || "";
            if (res.isFinal) {
              finalStr += part;
            } else {
              interimStr += part;
            }
          }
        }

        if (interimStr) {
          setInterimText(interimStr);
        }

        if (finalStr.trim()) {
          const text = finalStr.trim();
          setTranscript(text);
          setInterimText("");
          setState("idle");
          isListeningRef.current = false;
          if (onTranscriptReady) {
            onTranscriptReady(text);
          }
        }
      };

      instance.onerror = (event: SpeechRecognitionErrorEventLike) => {
        isListeningRef.current = false;
        if (event.error === "no-speech") {
          setState("error");
          setErrorMessage("No speech detected. Please speak clearly into your microphone and try again.");
        } else if (event.error === "not-allowed" || event.error === "permission-denied") {
          setState("error");
          setErrorMessage("Microphone access was denied. Please allow microphone permissions or type your answer.");
        } else if (event.error === "aborted") {
          setState("idle");
        } else {
          setState("error");
          setErrorMessage(`Speech recognition error: ${event.error}. Please type your answer.`);
        }
      };

      instance.onend = () => {
        isListeningRef.current = false;
        setState((prev) => (prev === "listening" ? "idle" : prev));
      };

      recognitionRef.current = instance;
      instance.start();
    } catch (err: unknown) {
      isListeningRef.current = false;
      setState("error");
      const errStr = err instanceof Error ? err.message : String(err);
      setErrorMessage(`Failed to start speech recognition: ${errStr}`);
    }
  }, [isSupported, locale, onTranscriptReady]);

  const reset = useCallback(() => {
    stopListening();
    setTranscript("");
    setInterimText("");
    setErrorMessage(null);
    setState("idle");
  }, [stopListening]);

  return {
    state,
    isListening: state === "listening",
    isSupported,
    transcript,
    interimText,
    errorMessage,
    startListening,
    stopListening,
    reset,
  };
}
