import { useState, useEffect, useRef } from "react";
import {
  Mic,
  Square,
  X,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Volume2,
  Loader2,
  Trash2,
  Sparkles,
  Edit3,
} from "lucide-react";
import { Button } from "@/components/Button";
import { useLanguage } from "@/context/LanguageContext";
import { useAudioRecorder, type UseAudioRecorderReturn } from "@/hooks/useAudioRecorder";
import type { UseSpeechRecognitionReturn } from "@/hooks/useSpeechRecognition";
import {
  transcribeAudio,
  type TranscriptionResult,
} from "@/services/speechService";
import { cn } from "@/lib/utils";

interface VoiceRecordingPanelProps {
  recorder: UseAudioRecorderReturn;
  onRecordingComplete?: (blob: Blob, duration: number) => void;
  onRecordingDiscard?: () => void;
  onTranscriptionSuccess?: (text: string, lang: string, isMock: boolean) => void;
  onTranscribingChange?: (inProgress: boolean) => void;
  onSwitchToTyping?: () => void;
  autoTranscribe?: boolean;
  className?: string;
}

export function VoiceRecordingPanel({
  recorder,
  onRecordingComplete,
  onRecordingDiscard,
  onTranscriptionSuccess,
  onTranscribingChange,
  onSwitchToTyping,
  autoTranscribe = true,
  className,
}: VoiceRecordingPanelProps) {
  const { t, language } = useLanguage();
  const {
    state,
    duration,
    audioBlob,
    audioUrl,
    errorMessageKey,
    audioLevel,
    startRecording,
    stopRecording,
    cancelRecording,
    clearRecording,
  } = recorder;

  // Transcription state
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionStage, setTranscriptionStage] = useState<
    "uploading" | "transcribing" | null
  >(null);
  const [transcriptionResult, setTranscriptionResult] =
    useState<TranscriptionResult | null>(null);
  const [transcriptionError, setTranscriptionError] = useState<{
    code: string;
    message: string;
  } | null>(null);

  // Notify parent if recording completed
  useEffect(() => {
    if (state === "recorded" && audioBlob) {
      onRecordingComplete?.(audioBlob, duration);
    }
  }, [state, audioBlob, duration, onRecordingComplete]);

  // Notify parent when transcription state changes
  useEffect(() => {
    onTranscribingChange?.(isTranscribing);
  }, [isTranscribing, onTranscribingChange]);

  const hasAutoTranscribedRef = useRef(false);

  // Reset transcription state when recorder resets
  useEffect(() => {
    if (state === "idle" || state === "listening" || state === "requesting") {
      hasAutoTranscribedRef.current = false;
      setIsTranscribing(false);
      setTranscriptionStage(null);
      setTranscriptionResult(null);
      setTranscriptionError(null);
    }
  }, [state]);

  const handleDiscard = () => {
    hasAutoTranscribedRef.current = false;
    setIsTranscribing(false);
    setTranscriptionStage(null);
    setTranscriptionResult(null);
    setTranscriptionError(null);
    clearRecording();
    onRecordingDiscard?.();
  };

  const handleStartTranscribe = async () => {
    if (!audioBlob) return;

    setIsTranscribing(true);
    setTranscriptionStage("uploading");
    setTranscriptionError(null);

    // Smooth transition from upload to transcribe status
    const stageTimer = setTimeout(() => {
      setTranscriptionStage("transcribing");
    }, 400);

    try {
      const result = await transcribeAudio(audioBlob, language);
      clearTimeout(stageTimer);
      setIsTranscribing(false);
      setTranscriptionStage(null);

      if (result.status === "success" && result.text) {
        setTranscriptionResult(result);
        onTranscriptionSuccess?.(result.text, result.language, result.is_mock);
      } else {
        setTranscriptionError({
          code: result.error_code || "provider_failure",
          message: result.message || "",
        });
      }
    } catch (err: unknown) {
      clearTimeout(stageTimer);
      setIsTranscribing(false);
      setTranscriptionStage(null);
      setTranscriptionError({
        code: "network_error",
        message: err instanceof Error ? err.message : "Network error",
      });
    }
  };

  // Trigger auto-transcription on recording completion when autoTranscribe is true
  useEffect(() => {
    if (autoTranscribe && state === "recorded" && audioBlob && !hasAutoTranscribedRef.current) {
      hasAutoTranscribedRef.current = true;
      void handleStartTranscribe();
    }
  }, [autoTranscribe, state, audioBlob]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const progressPercent = Math.min(100, Math.round((duration / 60) * 100));

  // If idle, panel is hidden
  if (state === "idle") {
    return null;
  }

  // Requesting Permission
  if (state === "requesting") {
    return (
      <div
        className={cn(
          "w-full rounded-2xl border border-primary/20 bg-primary/5 p-4 shadow-sm transition-all animate-in fade-in duration-200",
          className
        )}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-primary animate-spin">
              <Loader2 className="size-5" />
            </span>
            <div>
              <p className="text-sm font-medium text-foreground">
                {t("assessment.voice.requesting")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("assessment.voice.idle")}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={cancelRecording}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="size-4 mr-1" />
            {t("assessment.voice.cancel")}
          </Button>
        </div>
      </div>
    );
  }

  // Listening / Recording or Finalizing
  if (state === "listening" || state === "stopping") {
    const isStopping = state === "stopping";
    return (
      <div
        className={cn(
          "w-full rounded-2xl border-2 border-red-500/30 bg-red-50/70 p-4 shadow-sm dark:bg-red-950/20 transition-all animate-in fade-in duration-200",
          className
        )}
        role="status"
        aria-live="assertive"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex size-4 shrink-0 items-center justify-center">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex size-3 rounded-full bg-red-600" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {isStopping
                    ? t("assessment.voice.stopping")
                    : t("assessment.voice.listening")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("assessment.voice.timeLimit")}
                </p>
              </div>
            </div>

            {/* Live animated waveform visualizer */}
            <div
              className="hidden sm:flex items-center gap-1 h-6 px-2 shrink-0"
              aria-hidden="true"
            >
              {[0.4, 0.8, 0.5, 1.0, 0.7, 0.3].map((heightMultiplier, idx) => {
                const dynamicHeight = Math.max(
                  4,
                  Math.round(
                    24 * heightMultiplier * (0.3 + (audioLevel / 100) * 0.7)
                  )
                );
                return (
                  <span
                    key={idx}
                    className="w-1 rounded-full bg-red-500 transition-all duration-100 ease-out"
                    style={{ height: `${dynamicHeight}px` }}
                  />
                );
              })}
            </div>

            {/* Timer and Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-sm font-bold text-red-600 dark:text-red-400 bg-red-100/80 dark:bg-red-950/60 px-2.5 py-1 rounded-md">
                {formatTime(duration)} / 01:00
              </span>

              <button
                type="button"
                onClick={stopRecording}
                disabled={isStopping}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow hover:bg-red-700 disabled:opacity-50 transition-colors"
                aria-label={t("assessment.voice.stop")}
              >
                <Square className="size-3.5 fill-current" />
                <span className="hidden sm:inline">
                  {t("assessment.voice.stop")}
                </span>
              </button>

              <button
                type="button"
                onClick={cancelRecording}
                disabled={isStopping}
                className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                aria-label={t("assessment.voice.cancel")}
                title={t("assessment.voice.cancel")}
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* 60-second limit visual progress bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-red-200/60 dark:bg-red-950">
            <div
              className="h-full bg-red-600 transition-all duration-300 ease-linear rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Recorded State with Transcription Controls
  if (state === "recorded" && audioUrl) {
    return (
      <div
        className={cn(
          "w-full rounded-2xl border border-border bg-card p-4 shadow-sm transition-all animate-in fade-in duration-200 space-y-3",
          className
        )}
        role="region"
        aria-label={t("assessment.voice.recorded")}
      >
        {/* Header & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-full bg-primary/10 text-primary">
              <CheckCircle2 className="size-4" />
            </span>
            <div>
              <h4 className="text-sm font-semibold text-foreground">
                {t("assessment.voice.recorded")}
              </h4>
              <p className="text-xs text-muted-foreground">
                {formatTime(duration)} — {t("assessment.voice.playback")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void startRecording()}
              disabled={isTranscribing}
              className="text-xs"
            >
              <RotateCcw className="size-3.5 mr-1" />
              {t("assessment.voice.reRecord")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDiscard}
              disabled={isTranscribing}
              className="text-xs text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="size-3.5 mr-1" />
              {t("assessment.voice.discard")}
            </Button>
          </div>
        </div>

        {/* Audio Player */}
        <div className="flex items-center gap-3">
          <audio
            src={audioUrl}
            controls
            className="w-full h-9 rounded-lg focus:outline-none"
          />
        </div>

        {/* Transcription Action or Loading or Status */}
        {isTranscribing ? (
          <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-sm text-foreground">
            <Loader2 className="size-5 shrink-0 text-primary animate-spin" />
            <div className="min-w-0">
              <p className="font-semibold text-xs sm:text-sm">
                {transcriptionStage === "uploading"
                  ? t("assessment.voice.uploading")
                  : t("assessment.voice.transcribing")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("assessment.voice.transcribingWait")}
              </p>
            </div>
          </div>
        ) : transcriptionError ? (
          <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-xs sm:text-sm text-destructive space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">
                  {transcriptionError.code === "missing_credentials"
                    ? t("assessment.voice.err.missingCredentials")
                    : transcriptionError.code === "no_speech"
                    ? t("assessment.voice.err.noSpeech")
                    : transcriptionError.code === "unsupported_format"
                    ? t("assessment.voice.err.unsupportedFormat")
                    : transcriptionError.code === "timeout"
                    ? t("assessment.voice.err.timeout")
                    : t("assessment.voice.err.providerFailure")}
                </p>
                {transcriptionError.message && (
                  <p className="text-xs text-destructive/80 mt-1 font-mono">
                    {transcriptionError.message}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleStartTranscribe()}
                className="text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
              >
                {t("assessment.voice.retryTranscription")}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSwitchToTyping?.()}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                <Edit3 className="size-3.5 mr-1" />
                {t("assessment.voice.switchToTyping")}
              </Button>
            </div>
          </div>
        ) : transcriptionResult ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 p-3.5 text-xs sm:text-sm space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{t("assessment.voice.transcriptionCompleted")}</span>
            </div>
            {transcriptionResult.is_mock && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                {t("assessment.voice.mockNotice")}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => void handleStartTranscribe()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <Sparkles className="size-4" />
              <span>{t("assessment.voice.transcribeBtn")}</span>
            </button>
            <p className="text-xs text-muted-foreground text-center sm:text-right">
              {t("assessment.voice.playback")}
            </p>
          </div>
        )}
      </div>
    );
  }

  // Error State during recording
  if (state === "error") {
    return (
      <div
        className={cn(
          "w-full rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-destructive shadow-sm transition-all animate-in fade-in duration-200",
          className
        )}
        role="alert"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="size-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                {errorMessageKey
                  ? t(errorMessageKey)
                  : t("assessment.voice.err.failed")}
              </p>
              <p className="text-xs text-destructive/80 mt-0.5">
                {t("assessment.voice.idle")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void startRecording()}
              className="text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              {t("assessment.voice.tryAgain")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDiscard}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export interface VoiceRecognitionPanelProps {
  recognition: UseSpeechRecognitionReturn;
  onAcceptTranscript?: (text: string) => void;
  onSwitchToTyping?: () => void;
  className?: string;
}

/**
 * Real-time voice recognition panel utilizing the browser Web Speech API.
 * Supports listening, processing, transcript-ready, and localized error states.
 */
export function VoiceRecognitionPanel({
  recognition,
  onAcceptTranscript,
  onSwitchToTyping,
  className,
}: VoiceRecognitionPanelProps) {
  const { t, language } = useLanguage();
  const {
    state,
    transcript,
    interimTranscript,
    errorMessageKey,
    duration,
    locale,
    startListening,
    stopListening,
    cancelListening,
    reset,
  } = recognition;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const progressPercent = Math.min(100, Math.round((duration / 60) * 100));

  if (state === "idle") {
    return null;
  }

  // Requesting Microphone Permission
  if (state === "requesting") {
    return (
      <div
        className={cn(
          "w-full rounded-2xl border border-primary/20 bg-primary/5 p-4 shadow-sm transition-all animate-in fade-in duration-200",
          className
        )}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-primary animate-spin">
              <Loader2 className="size-5" />
            </span>
            <div>
              <p className="text-sm font-medium text-foreground">
                {t("assessment.voice.requesting")}
              </p>
              <p className="text-xs text-muted-foreground">
                {locale === "te-IN" ? "తెలుగు (భారత్) · te-IN" : "English (India) · en-IN"}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={cancelListening}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="size-4 mr-1" />
            {t("assessment.voice.cancel")}
          </Button>
        </div>
      </div>
    );
  }

  // Listening state with real-time speech preview
  if (state === "listening") {
    return (
      <div
        className={cn(
          "w-full rounded-2xl border-2 border-red-500/30 bg-red-50/70 p-4 shadow-sm dark:bg-red-950/20 transition-all animate-in fade-in duration-200 space-y-3",
          className
        )}
        role="status"
        aria-live="assertive"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex size-4 shrink-0 items-center justify-center">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex size-3 rounded-full bg-red-600" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">
                {language === "te"
                  ? t("assessment.voice.listeningTe")
                  : t("assessment.voice.listeningEn")}
              </p>
              <p className="text-xs text-muted-foreground">
                {locale === "te-IN" ? "తెలుగు (భారత్) · te-IN" : "English (India) · en-IN"} — {t("assessment.voice.timeLimit")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-sm font-bold text-red-600 dark:text-red-400 bg-red-100/80 dark:bg-red-950/60 px-2.5 py-1 rounded-md">
              {formatTime(duration)} / 01:00
            </span>

            <button
              type="button"
              onClick={stopListening}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow hover:bg-red-700 transition-colors"
              aria-label={t("assessment.voice.stop")}
            >
              <Square className="size-3.5 fill-current" />
              <span className="hidden sm:inline">{t("assessment.voice.stop")}</span>
            </button>

            <button
              type="button"
              onClick={cancelListening}
              className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              aria-label={t("assessment.voice.cancel")}
              title={t("assessment.voice.cancel")}
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Real-time speech preview box */}
        <div className="rounded-xl bg-background/90 border border-red-200/60 dark:border-red-950/60 p-3 text-sm min-h-[2.8rem] flex items-center">
          {transcript || interimTranscript ? (
            <p className="text-foreground leading-relaxed text-sm">
              <span className="font-medium">{transcript}</span>{" "}
              <span className="text-muted-foreground italic font-normal">{interimTranscript}</span>
            </p>
          ) : (
            <p className="text-xs text-muted-foreground italic flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-red-500 animate-pulse" />
              {t("assessment.voice.interimPlaceholder")}
            </p>
          )}
        </div>

        {/* 60-second limit visual progress bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-red-200/60 dark:bg-red-950">
          <div
            className="h-full bg-red-600 transition-all duration-300 ease-linear rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    );
  }

  // Processing state
  if (state === "processing") {
    return (
      <div
        className={cn(
          "w-full rounded-2xl border border-primary/20 bg-primary/5 p-4 shadow-sm transition-all animate-in fade-in duration-200",
          className
        )}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <Loader2 className="size-5 shrink-0 text-primary animate-spin" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              {t("assessment.voice.processing")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("assessment.voice.transcribingWait")}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Ready / Transcript-Ready state
  if (state === "ready" && transcript) {
    return (
      <div
        className={cn(
          "w-full rounded-2xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 shadow-sm transition-all animate-in fade-in duration-200 space-y-3",
          className
        )}
        role="region"
        aria-label={t("assessment.voice.transcriptReady")}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 pb-2.5">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-sm">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{t("assessment.voice.transcriptReady")}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={startListening}
              className="text-xs border-emerald-500/30 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/10"
            >
              <RotateCcw className="size-3.5 mr-1" />
              {t("assessment.voice.reRecord")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={reset}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              <Trash2 className="size-3.5 mr-1" />
              {t("assessment.voice.discard")}
            </Button>
          </div>
        </div>

        {/* Editable Transcript preview badge */}
        <div className="rounded-xl bg-background/90 border border-emerald-500/20 p-3 text-sm text-foreground leading-relaxed">
          <p className="font-medium">"{transcript}"</p>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-0.5">
          <span>{locale === "te-IN" ? "భాష: తెలుగు (te-IN)" : "Language: English (en-IN)"}</span>
          <button
            type="button"
            onClick={onSwitchToTyping}
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            <Edit3 className="size-3.5" />
            {t("assessment.voice.switchToTyping")}
          </button>
        </div>
      </div>
    );
  }

  // Error state
  if (state === "error") {
    return (
      <div
        className={cn(
          "w-full rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-destructive shadow-sm transition-all animate-in fade-in duration-200",
          className
        )}
        role="alert"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="size-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                {errorMessageKey ? t(errorMessageKey) : t("assessment.voice.err.failed")}
              </p>
              <p className="text-xs text-destructive/80 mt-1">
                {t("assessment.voice.idle")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={startListening}
              className="text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              {t("assessment.voice.tryAgain")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onSwitchToTyping}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              {t("assessment.voice.switchToTyping")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={reset}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

