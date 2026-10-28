<<<<<<< Updated upstream
import React, { useState } from "react";
import { Volume2, Square, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpeechSynthesisButtonProps {
  text: string;
  messageId: string;
  isSpeaking: boolean;
  isCurrentMessage: boolean;
  onSpeak: (text: string, id: string) => void;
  onStop: () => void;
  className?: string;
}

export function SpeechSynthesisButton({
  text,
  messageId,
  isSpeaking,
  isCurrentMessage,
  onSpeak,
  onStop,
  className,
}: SpeechSynthesisButtonProps) {
  const [hasPlayed, setHasPlayed] = useState(false);
  const isPlayingThis = isSpeaking && isCurrentMessage;

  if (isPlayingThis) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onStop();
        }}
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary border border-primary/30 transition-all hover:bg-primary/30 active:scale-95",
          className
        )}
        aria-label="Stop speaking"
        title="Stop speaking"
      >
        <Square className="size-3 fill-current" />
        <span>Stop</span>
      </button>
    );
  }

  if (hasPlayed) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onSpeak(text, messageId);
        }}
        className={cn(
          "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-background/60 transition-all active:scale-95",
          className
        )}
        aria-label="Replay"
        title="Replay this question"
      >
        <RotateCcw className="size-3.5" />
        <span>Replay</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setHasPlayed(true);
        onSpeak(text, messageId);
      }}
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-background/60 transition-all active:scale-95",
        className
      )}
      aria-label="Listen"
      title="Listen to this question"
    >
      <Volume2 className="size-3.5" />
      <span>Listen</span>
    </button>
=======
import React from "react";
import { Volume2, Square, RotateCcw, VolumeX, AlertCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { UseSpeechSynthesisReturn } from "@/hooks/useSpeechSynthesis";
import { cn } from "@/lib/utils";

export interface SpeechSynthesisButtonProps {
  text: string;
  messageId: string;
  tts: UseSpeechSynthesisReturn;
  className?: string;
}

/**
 * Text-to-Speech button component for assistant questions and responses.
 * Provides Speak, Stop, and Replay controls, supports en-IN and te-IN,
 * prevents overlapping utterances, displays Ready / Speaking / Error / Unavailable
 * states, and provides clear device voice feedback.
 */
export function SpeechSynthesisButton({
  text,
  messageId,
  tts,
  className,
}: SpeechSynthesisButtonProps) {
  const { t, language } = useLanguage();
  const {
    isSupported,
    isSpeaking,
    speakingId,
    errorId,
    hasVoiceForLanguage,
    speak,
    stop,
    replay,
  } = tts;

  const isCurrentSpeaking = isSpeaking && speakingId === messageId;
  const isCurrentError = Boolean(errorId && errorId === messageId);

  // 1. Unavailable State (speechSynthesis unsupported in browser)
  if (!isSupported) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 mt-2 pt-1 border-t border-border/40 text-[11px] text-muted-foreground/70 select-none",
          className
        )}
        title={t("assessment.tts.notSupported")}
      >
        <VolumeX className="size-3.5 text-muted-foreground/60" aria-hidden="true" />
        <span className="hidden sm:inline">{t("assessment.tts.notSupported")}</span>
      </div>
    );
  }

  // 2. Error State (synthesis failed for this utterance)
  if (isCurrentError) {
    return (
      <div className={cn("inline-flex items-center gap-2 mt-2 pt-1 border-t border-border/40", className)}>
        <span
          className="inline-flex items-center gap-1 text-[11px] text-destructive font-medium"
          role="status"
          title={t("assessment.tts.error")}
        >
          <AlertCircle className="size-3" aria-hidden="true" />
          <span>{t("assessment.tts.error")}</span>
        </span>

        {/* Retry / Replay button */}
        <button
          type="button"
          onClick={() => replay(text, messageId)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-foreground hover:bg-muted transition-colors underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
          aria-label={t("assessment.tts.replay")}
          title={t("assessment.tts.replay")}
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{t("assessment.tts.replay")}</span>
        </button>
      </div>
    );
  }

  // 3. Speaking State (actively playing this utterance)
  if (isCurrentSpeaking) {
    return (
      <div
        className={cn("inline-flex items-center gap-1.5 mt-2 pt-1 border-t border-border/40", className)}
        role="region"
        aria-label="Speech playback controls"
      >
        {/* Animated speaking indicator */}
        <span
          className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-medium"
          role="status"
          aria-live="polite"
        >
          <span className="relative flex size-2 mr-0.5" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-primary" />
          </span>
          {t("assessment.tts.speaking")}
        </span>

        {/* Stop button */}
        <button
          type="button"
          onClick={stop}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-destructive hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-destructive"
          aria-label={t("assessment.tts.stop")}
          title={t("assessment.tts.stop")}
        >
          <Square className="size-3 fill-current" aria-hidden="true" />
          <span>{t("assessment.tts.stop")}</span>
        </button>

        {/* Replay button */}
        <button
          type="button"
          onClick={() => replay(text, messageId)}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
          aria-label={t("assessment.tts.replay")}
          title={t("assessment.tts.replay")}
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{t("assessment.tts.replay")}</span>
        </button>
      </div>
    );
  }

  // 4. Ready / Idle State
  return (
    <div className={cn("inline-flex items-center gap-2 mt-2 pt-1 border-t border-border/40", className)}>
      <button
        type="button"
        onClick={() => speak(text, messageId)}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground hover:text-primary transition-colors group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded px-1 py-0.5"
        aria-label={t("assessment.tts.speak")}
        title={
          hasVoiceForLanguage
            ? `${t("assessment.tts.speak")} (${language === "te" ? "te-IN" : "en-IN"})`
            : `${t("assessment.tts.speak")} — ${t("assessment.tts.noVoice")}`
        }
      >
        <Volume2 className="size-3.5 group-hover:scale-110 transition-transform text-primary/80" aria-hidden="true" />
        <span>{t("assessment.tts.speak")}</span>
      </button>

      {/* Voice availability indicator if selected language does not have an installed voice on device */}
      {language === "te" && !hasVoiceForLanguage && (
        <span
          className="text-[10px] text-amber-600 dark:text-amber-400 inline-flex items-center gap-0.5"
          title={t("assessment.tts.noVoice")}
        >
          <AlertCircle className="size-3" aria-hidden="true" />
          <span className="hidden sm:inline">{t("assessment.tts.deviceVoice")}</span>
        </span>
      )}
    </div>
>>>>>>> Stashed changes
  );
}
