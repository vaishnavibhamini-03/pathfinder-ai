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
  );
}
