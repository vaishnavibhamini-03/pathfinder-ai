/**
 * LIFEPath AI — Opportunity Voice Assistant Bar (Module 12)
 *
 * Integrates voice recognition, animated assistant avatar, natural language
 * intent parsing (English & Telugu), dynamic search filter application,
 * and spoken response feedback via speech synthesis.
 */

import { useState, useEffect } from "react";
import { Mic, MicOff, Send, Sparkles, Volume2, VolumeX, CornerDownLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/Button";
import { AssistantAvatar, type AssistantState } from "@/components/voice/AssistantAvatar";
import { useLanguage } from "@/context/LanguageContext";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { parseVoiceOpportunityIntent } from "@/services/opportunityService";
import type { OpportunitySearchFilters, OpportunityVoiceQuery } from "@/types/opportunities";
import { cn } from "@/lib/utils";

interface OpportunityVoiceBarProps {
  currentFilters: OpportunitySearchFilters;
  onApplyVoiceFilters: (updated: Partial<OpportunitySearchFilters>, voiceFeedback: OpportunityVoiceQuery) => void;
}

export function OpportunityVoiceBar({
  currentFilters,
  onApplyVoiceFilters,
}: OpportunityVoiceBarProps) {
  const { t, language } = useLanguage();
  const [typedText, setTypedText] = useState("");
  const [lastQuery, setLastQuery] = useState<OpportunityVoiceQuery | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const isTe = language === "te";

  // Speech Synthesis for vocal assistant responses
  const { speak, stop: stopSpeaking, isSpeaking } = useSpeechSynthesis({
    language: isTe ? "te" : "en",
  });

  // Speech Recognition for user voice inputs
  const {
    state: recognitionState,
    transcript,
    isListening,
    startListening,
    stopListening,
    isSupported,
  } = useSpeechRecognition({
    language: isTe ? "te" : "en",
    onTranscriptReady: (spokenText) => {
      handleProcessQuery(spokenText);
    },
  });

  const handleProcessQuery = (text: string) => {
    if (!text.trim()) return;
    setIsProcessing(true);

    const parsed = parseVoiceOpportunityIntent(text, language);
    setLastQuery(parsed);

    const updatedFilters: Partial<OpportunitySearchFilters> = {};
    if (parsed.detectedCategory) updatedFilters.category = parsed.detectedCategory;
    if (parsed.detectedPathwayId) updatedFilters.pathwayId = parsed.detectedPathwayId;
    if (parsed.detectedLocation) updatedFilters.locationQuery = parsed.detectedLocation;
    if (parsed.detectedWorkType) updatedFilters.workType = parsed.detectedWorkType;

    onApplyVoiceFilters(updatedFilters, parsed);

    // Speak vocal confirmation response
    const spokenResponse = isTe ? parsed.feedbackTe : parsed.feedbackEn;
    speak(spokenResponse, isTe ? "te-IN" : "en-IN");

    setIsProcessing(false);
    setTypedText("");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedText.trim()) return;
    handleProcessQuery(typedText);
  };

  // Determine avatar state
  let avatarState: AssistantState = "idle";
  if (isListening) avatarState = "listening";
  else if (isProcessing) avatarState = "processing";
  else if (isSpeaking) avatarState = "speaking";

  return (
    <div className="rounded-xl border border-accent/30 bg-gradient-to-r from-accent/5 via-card to-background p-4 sm:p-5 shadow-sm space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <AssistantAvatar state={avatarState} size="sm" />
          <div>
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <span>{t("opportunities.voice.title")}</span>
              <Sparkles className="size-3.5 text-accent" aria-hidden="true" />
            </h2>
            <p className="text-xs text-muted-foreground">
              {t("opportunities.voice.subtitle")}
            </p>
          </div>
        </div>

        {/* Voice Trigger & Audio Controls */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          {isSpeaking && (
            <button
              type="button"
              onClick={stopSpeaking}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted"
              title={t("opportunities.voice.stopAudio")}
            >
              <VolumeX className="size-3.5 text-rose-500" />
              <span>{t("opportunities.voice.mute")}</span>
            </button>
          )}

          {isSupported && (
            <Button
              type="button"
              variant={isListening ? "accent" : "secondary"}
              size="sm"
              onClick={isListening ? stopListening : startListening}
              className={cn(
                "rounded-full gap-1.5 px-3 py-1.5 text-xs font-medium",
                isListening && "animate-pulse"
              )}
            >
              {isListening ? (
                <>
                  <MicOff className="size-3.5" />
                  <span>{t("opportunities.voice.listening")}</span>
                </>
              ) : (
                <>
                  <Mic className="size-3.5" />
                  <span>{t("opportunities.voice.speak")}</span>
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Voice Transcript / Live Input Form */}
      <form onSubmit={handleFormSubmit} className="relative flex items-center gap-2">
        <input
          type="text"
          value={isListening ? transcript || t("opportunities.voice.listeningPrompt") : typedText}
          onChange={(e) => setTypedText(e.target.value)}
          disabled={isListening}
          placeholder={
            isTe
              ? "ఉదా: 'నా నైపుణ్యాలకు సరిపోయే అప్రెంటిస్‌షిప్‌లను చూపించు'..."
              : "e.g., 'Find apprenticeships for my selected pathway in Hyderabad'..."
          }
          className="w-full rounded-lg border border-input bg-background/90 px-3.5 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-70"
        />

        <Button
          type="submit"
          size="sm"
          disabled={!typedText.trim() || isListening || isProcessing}
          className="shrink-0 gap-1 rounded-lg px-3 py-2 text-xs"
        >
          {isProcessing ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Send className="size-3.5" />
          )}
          <span className="hidden sm:inline">{t("opportunities.voice.ask")}</span>
        </Button>
      </form>

      {/* Assistant Voice Response Feedback */}
      {lastQuery && (
        <div className="rounded-lg border border-border bg-card/80 p-3 text-xs space-y-1.5 animate-in fade-in duration-200">
          <div className="flex items-start justify-between gap-2">
            <span className="font-semibold text-accent flex items-center gap-1">
              <Sparkles className="size-3" />
              {t("opportunities.voice.assistantSaid")}:
            </span>
            <span className="text-[11px] text-muted-foreground italic">
              "{lastQuery.rawText}"
            </span>
          </div>
          <p className="text-foreground leading-relaxed">
            {isTe ? lastQuery.feedbackTe : lastQuery.feedbackEn}
          </p>
        </div>
      )}
    </div>
  );
}
