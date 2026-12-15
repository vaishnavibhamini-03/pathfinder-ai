import { useState, useRef, useEffect, useCallback } from "react";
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
    reset,
  };
}
