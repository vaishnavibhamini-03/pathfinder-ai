import { useState, useRef, useEffect, useCallback } from "react";
import type { TranslationKey } from "@/translations";

export type RecorderState =
  | "idle"
  | "requesting"
  | "listening"
  | "stopping"
  | "recorded"
  | "error";

export type RecorderErrorCode =
  | "not_supported"
  | "permission_denied"
  | "no_device"
  | "empty"
  | "failed"
  | null;

export interface UseAudioRecorderReturn {
  state: RecorderState;
  duration: number; // 0 - 60 seconds
  audioBlob: Blob | null;
  audioUrl: string | null;
  error: RecorderErrorCode;
  errorMessageKey: TranslationKey | null;
  audioLevel: number; // 0 - 100 for visualizer
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  cancelRecording: () => void;
  clearRecording: () => void;
}

const MAX_RECORDING_SECONDS = 60;

function getSupportedMimeType(): string {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return "";
  }
  if (typeof MediaRecorder.isTypeSupported !== "function") {
    return "";
  }
  const preferredTypes = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
    "audio/wav",
  ];
  for (const type of preferredTypes) {
    try {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    } catch {
      // Continue to next candidate
    }
  }
  return "";
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [state, setState] = useState<RecorderState>("idle");
  const [duration, setDuration] = useState<number>(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<RecorderErrorCode>(null);
  const [errorMessageKey, setErrorMessageKey] = useState<TranslationKey | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const isCancelledRef = useRef<boolean>(false);
  const durationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  // AudioContext for visual feedback (volume level)
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const stopTracks = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      try {
        audioContextRef.current.close();
      } catch {
        // ignore
      }
      audioContextRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer();
      stopTracks();
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [clearTimer, stopTracks, audioUrl]);

  const stopRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      setState("stopping");
      clearTimer();
      try {
        mediaRecorderRef.current.stop();
      } catch {
        stopTracks();
        setState("idle");
      }
    }
  }, [clearTimer, stopTracks]);

  const cancelRecording = useCallback(() => {
    isCancelledRef.current = true;
    clearTimer();
    stopTracks();

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }

    chunksRef.current = [];
    durationRef.current = 0;
    setDuration(0);
    setError(null);
    setErrorMessageKey(null);
    setState("idle");
  }, [clearTimer, stopTracks]);

  const clearRecording = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);
    durationRef.current = 0;
    setError(null);
    setErrorMessageKey(null);
    setState("idle");
  }, [audioUrl]);

  const startRecording = useCallback(async () => {
    // 1. Check browser support
    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("not_supported");
      setErrorMessageKey("assessment.voice.err.notSupported");
      setState("error");
      return;
    }

    // Reset previous session
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setError(null);
    setErrorMessageKey(null);
    setDuration(0);
    durationRef.current = 0;
    chunksRef.current = [];
    isCancelledRef.current = false;

    // 2. Request permission
    setState("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // If user cancelled while permission dialog was open
      if (isCancelledRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        setState("idle");
        return;
      }

      mediaStreamRef.current = stream;

      // Setup audio analysis for live waveform visualization
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const audioCtx = new AudioCtx();
          audioContextRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          analyserRef.current = analyser;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const updateAudioLevel = () => {
            if (!analyserRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const average = sum / dataArray.length;
            const level = Math.min(100, Math.round((average / 128) * 100));
            setAudioLevel(level);
            animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
          };
          updateAudioLevel();
        }
      } catch {
        // AudioContext error shouldn't prevent recording
      }

      const mimeType = getSupportedMimeType();
      let recorder: MediaRecorder;
      try {
        const options: MediaRecorderOptions = mimeType ? { mimeType } : {};
        recorder = new MediaRecorder(stream, options);
      } catch (constructErr) {
        console.warn("Failed to instantiate MediaRecorder with options, falling back to default constructor:", constructErr);
        recorder = new MediaRecorder(stream);
      }
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0 && !isCancelledRef.current) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        clearTimer();
        stopTracks();
        setError("failed");
        setErrorMessageKey("assessment.voice.err.failed");
        setState("error");
      };

      recorder.onstop = () => {
        clearTimer();
        stopTracks();

        if (isCancelledRef.current) {
          chunksRef.current = [];
          return;
        }

        const recordedChunks = chunksRef.current;
        const totalSize = recordedChunks.reduce((acc, chunk) => acc + chunk.size, 0);
        const elapsedMs = Date.now() - startTimeRef.current;

        if (recordedChunks.length === 0 || totalSize === 0 || (durationRef.current === 0 && elapsedMs < 300)) {
          setError("empty");
          setErrorMessageKey("assessment.voice.err.empty");
          setState("error");
          return;
        }

        const actualMime = mimeType || recorder.mimeType || "audio/webm";
        const blob = new Blob(recordedChunks, { type: actualMime });
        const url = URL.createObjectURL(blob);

        setAudioBlob(blob);
        setAudioUrl(url);
        setState("recorded");
      };

      startTimeRef.current = Date.now();
      // Start recording with 250ms chunks, fallback if timeslice not supported
      try {
        recorder.start(250);
      } catch {
        recorder.start();
      }
      setState("listening");

      // Start duration timer (1s interval) with max 60 seconds
      clearTimer();
      timerIntervalRef.current = setInterval(() => {
        setDuration((prev) => {
          const next = prev + 1;
          durationRef.current = next;
          if (next >= MAX_RECORDING_SECONDS) {
            stopRecording();
          }
          return next;
        });
      }, 1000);
    } catch (err: unknown) {
      stopTracks();
      const errorObj = err as { name?: string };
      if (
        errorObj.name === "NotAllowedError" ||
        errorObj.name === "PermissionDeniedError"
      ) {
        setError("permission_denied");
        setErrorMessageKey("assessment.voice.err.permissionDenied");
      } else if (
        errorObj.name === "NotFoundError" ||
        errorObj.name === "DevicesNotFoundError"
      ) {
        setError("no_device");
        setErrorMessageKey("assessment.voice.err.noDevice");
      } else {
        setError("failed");
        setErrorMessageKey("assessment.voice.err.failed");
      }
      setState("error");
    }
  }, [audioUrl, clearTimer, stopTracks, stopRecording]);

  return {
    state,
    duration,
    audioBlob,
    audioUrl,
    error,
    errorMessageKey,
    audioLevel,
    startRecording,
    stopRecording,
    cancelRecording,
    clearRecording,
  };
}
