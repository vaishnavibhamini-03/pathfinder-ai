import { useState, useRef, useEffect, useCallback } from "react";
<<<<<<< Updated upstream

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
=======
import type { Language, TranslationKey } from "@/translations";
import {
  getSpeechRecognitionService,
  type SpeechErrorCode,
} from "@/services/speechService";

export type SpeechState =
  | "idle"
  | "requesting"
  | "listening"
  | "processing"
  | "ready"
  | "error";

export interface UseSpeechRecognitionProps {
  language: Language;
  onTranscriptReady?: (transcript: string) => void;
  maxListeningSeconds?: number;
}

export interface UseSpeechRecognitionReturn {
  state: SpeechState;
  transcript: string;
  interimTranscript: string;
  error: SpeechErrorCode | null;
  errorMessageKey: TranslationKey | null;
  isSupported: boolean;
  locale: "en-IN" | "te-IN";
  duration: number;
  startListening: () => void;
  stopListening: () => void;
  cancelListening: () => void;
  reset: () => void;
}

const DEFAULT_MAX_SECONDS = 60;

export function useSpeechRecognition({
  language,
  onTranscriptReady,
  maxListeningSeconds = DEFAULT_MAX_SECONDS,
}: UseSpeechRecognitionProps): UseSpeechRecognitionReturn {
  const service = getSpeechRecognitionService();
  const isSupported = service.isSupported();
  const locale = service.getLocale(language);

  const [state, setState] = useState<SpeechState>("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [interimTranscript, setInterimTranscript] = useState<string>("");
  const [error, setError] = useState<SpeechErrorCode | null>(null);
  const [errorMessageKey, setErrorMessageKey] = useState<TranslationKey | null>(null);
  const [duration, setDuration] = useState<number>(0);

  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isCancelledRef = useRef<boolean>(false);
  const finalTranscriptRef = useRef<string>("");
  const interimTranscriptRef = useRef<string>("");
  const isListeningRef = useRef<boolean>(false);

  const clearTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    service.abort();
    isCancelledRef.current = false;
    finalTranscriptRef.current = "";
    interimTranscriptRef.current = "";
    isListeningRef.current = false;
    setTranscript("");
    setInterimTranscript("");
    setError(null);
    setErrorMessageKey(null);
    setDuration(0);
    setState("idle");
  }, [clearTimer, service]);

  const cancelListening = useCallback(() => {
    isCancelledRef.current = true;
    clearTimer();
    service.abort();
    isListeningRef.current = false;
    finalTranscriptRef.current = "";
    interimTranscriptRef.current = "";
    setTranscript("");
    setInterimTranscript("");
    setError(null);
    setErrorMessageKey(null);
    setDuration(0);
    setState("idle");
  }, [clearTimer, service]);

  const stopListening = useCallback(() => {
    if (isListeningRef.current) {
      setState("processing");
      clearTimer();
      service.stop();
    }
  }, [clearTimer, service]);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError("not_supported");
      setErrorMessageKey("assessment.voice.err.notSupportedBrowser");
      setState("error");
      return;
    }

    clearTimer();
    service.abort();

    isCancelledRef.current = false;
    finalTranscriptRef.current = "";
    isListeningRef.current = false;
    setTranscript("");
    setInterimTranscript("");
    setError(null);
    setErrorMessageKey(null);
    setDuration(0);
    setState("requesting");

    service.start(language, {
      onStart: () => {
        if (isCancelledRef.current) {
          service.abort();
          return;
        }
        isListeningRef.current = true;
        setState("listening");

        // Start duration counter (up to maxListeningSeconds)
        clearTimer();
        timerIntervalRef.current = setInterval(() => {
          setDuration((prev) => {
            const next = prev + 1;
            if (next >= maxListeningSeconds) {
              stopListening();
            }
            return next;
          });
        }, 1000);
      },

      onInterimResult: (text: string) => {
        if (!isCancelledRef.current) {
          interimTranscriptRef.current = text;
          setInterimTranscript(text);
        }
      },

      onFinalResult: (text: string) => {
        if (!isCancelledRef.current) {
          finalTranscriptRef.current = text;
          interimTranscriptRef.current = "";
          setTranscript(text);
          setInterimTranscript("");
        }
      },

      onError: (errorCode: SpeechErrorCode) => {
        clearTimer();
        isListeningRef.current = false;

        if (isCancelledRef.current && errorCode === "aborted") {
          setState("idle");
          return;
        }

        // If the browser reports no_speech but user already spoke words before pausing,
        // recover and finalize with the captured speech
        const capturedSpeech = (finalTranscriptRef.current || interimTranscriptRef.current).trim();
        if (errorCode === "no_speech" && capturedSpeech.length > 0) {
          setTranscript(capturedSpeech);
          setInterimTranscript("");
          setState("ready");
          onTranscriptReady?.(capturedSpeech);
          return;
        }

        let key: TranslationKey = "assessment.voice.err.failed";
        if (errorCode === "permission_denied") {
          key = "assessment.voice.err.permissionDenied";
        } else if (errorCode === "no_speech") {
          key = "assessment.voice.err.noSpeech";
        } else if (errorCode === "network_error") {
          key = "assessment.voice.err.network";
        } else if (errorCode === "audio_capture") {
          key = "assessment.voice.err.noDevice";
        } else if (errorCode === "not_supported") {
          key = "assessment.voice.err.notSupportedBrowser";
        }

        setError(errorCode);
        setErrorMessageKey(key);
        setState("error");
      },

      onEnd: () => {
        clearTimer();
        isListeningRef.current = false;

        if (isCancelledRef.current) {
          setState("idle");
          return;
        }

        const recognizedText = (finalTranscriptRef.current || interimTranscriptRef.current).trim();
        if (recognizedText.length > 0) {
          setTranscript(recognizedText);
          setInterimTranscript("");
          setState("ready");
          onTranscriptReady?.(recognizedText);
        } else {
          // If ended without any words recognized and not already in error state
          setState((prev) => {
            if (prev === "error") return prev;
            setError("no_speech");
            setErrorMessageKey("assessment.voice.err.noSpeech");
            return "error";
          });
        }
      },
    });
  }, [
    isSupported,
    service,
    language,
    maxListeningSeconds,
    clearTimer,
    stopListening,
    onTranscriptReady,
  ]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      clearTimer();
      service.abort();
    };
  }, [clearTimer, service]);

  return {
    state,
    transcript,
    interimTranscript,
    error,
    errorMessageKey,
    isSupported,
    locale,
    duration,
    startListening,
    stopListening,
    cancelListening,
>>>>>>> Stashed changes
    reset,
  };
}
