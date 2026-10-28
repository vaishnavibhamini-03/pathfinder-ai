/**
 * LIFEPath AI — Recommendation Card Component (Module 9)
 *
 * Renders a single personalized livelihood pathway recommendation with
 * explainable match scoring, suitability tier badge, skills breakdown,
 * action steps, audio readout, and interactive shortlisting/rejection.
 */

import { useState } from "react";
import {
  Sparkles,
  Star,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Briefcase,
  Volume2,
  Square,
  ChevronDown,
  ChevronUp,
  X,
  Target,
  ShieldCheck,
  Building,
  Award,
  BookOpen,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { PathwayRecommendation } from "@/types/recommendations";
import { cn } from "@/lib/utils";

interface RecommendationCardProps {
  recommendation: PathwayRecommendation;
  onShortlistToggle: (pathwayId: string) => void;
  onReject: (pathwayId: string) => void;
  isSpeaking: boolean;
  onSpeak: (text: string, id: string) => void;
  onStopSpeak: () => void;
}

export function RecommendationCard({
  recommendation,
  onShortlistToggle,
  onReject,
  isSpeaking,
  onSpeak,
  onStopSpeak,
}: RecommendationCardProps) {
  const { t, language } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);

  const isTe = language === "te";
  const { pathway, score, suitability, match_reasons, demonstrated_skills, skill_gaps, uncertain_skills } =
    recommendation;

  const title = isTe ? pathway.title_te : pathway.title;
  const sector = isTe ? pathway.sector_te : pathway.sector;
  const description = isTe ? pathway.description_te : pathway.description;
  const suitabilityLabel = isTe ? recommendation.suitability_label_te : recommendation.suitability_label;
  const nextStep = isTe ? recommendation.suggested_next_step_te : recommendation.suggested_next_step;

  // Work type badge label
  const workType = pathway.work_type || "both";
  const workTypeLabel =
    workType === "wage"
      ? t("recommendations.workType.wage")
      : workType === "self_employment"
      ? t("recommendations.workType.self_employment")
      : t("recommendations.workType.both");

  // Construct readable explanation for speech synthesis
  const speechText = isTe
    ? `సిఫార్సు చేయబడిన జీవనోపాధి: ${title}. వర్గం: ${sector}. అనుకూలత స్థాయి: ${suitabilityLabel}. సరిపోలిక స్కోరు: నూటికి ${score.totalScore}. వివరణ: ${description}. సూచించిన తదుపరి అడుగు: ${nextStep}`
    : `Recommended Pathway: ${title}. Sector: ${sector}. Suitability: ${suitabilityLabel}. Match score: ${score.totalScore} out of 100. About this work: ${description}. Suggested next step: ${nextStep}`;

  const handleSpeechToggle = () => {
    if (isSpeaking) {
      onStopSpeak();
    } else {
      onSpeak(speechText, pathway.pathway_id);
    }
  };

  return (
    <Card
      className={cn(
        "rounded-xl p-5 sm:p-6 transition-all border",
        recommendation.is_shortlisted
          ? "border-amber-500/50 bg-amber-500/[0.02] shadow-sm ring-1 ring-amber-500/30"
          : "border-border hover:border-primary/40"
      )}
      as="article"
    >
      {/* Header Badges & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Suitability Badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide",
              suitability === "explore_now" &&
                "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30",
              suitability === "consider_after_training" &&
                "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30",
              suitability === "needs_verification" &&
                "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                suitability === "explore_now" && "bg-emerald-500",
                suitability === "consider_after_training" && "bg-blue-500",
                suitability === "needs_verification" && "bg-amber-500"
              )}
              aria-hidden="true"
            />
            {suitabilityLabel}
          </span>

          {/* Sector Badge */}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-muted text-xs font-medium text-muted-foreground border border-border/60">
            <Building className="size-3" />
            {sector}
          </span>

          {/* Work Type Badge */}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-muted/60 text-xs font-medium text-muted-foreground border border-border/50">
            <Briefcase className="size-3" />
            {workTypeLabel}
          </span>
        </div>

        {/* Top Right Controls: Score & Shortlist */}
        <div className="flex items-center gap-2">
          <div className="text-right">
            <span className="text-xs font-semibold text-primary">
              {score.totalScore}%
            </span>
            <span className="hidden sm:inline text-[11px] text-muted-foreground ml-1">
              {isTe ? "సరిపోలిక" : "match"}
            </span>
          </div>

          {/* Shortlist Button */}
          <Button
            type="button"
            variant={recommendation.is_shortlisted ? "default" : "secondary"}
            size="sm"
            onClick={() => onShortlistToggle(pathway.pathway_id)}
            className={cn(
              "h-8 px-2.5 text-xs font-medium",
              recommendation.is_shortlisted && "bg-amber-500 hover:bg-amber-600 text-white"
            )}
            title={recommendation.is_shortlisted ? t("recommendations.action.shortlisted") : t("recommendations.action.shortlist")}
          >
            <Star
              className={cn(
                "size-3.5 mr-1",
                recommendation.is_shortlisted ? "fill-current" : ""
              )}
            />
            <span className="hidden sm:inline">
              {recommendation.is_shortlisted
                ? t("recommendations.action.shortlisted")
                : t("recommendations.action.shortlist")}
            </span>
          </Button>

          {/* Reject / Dismiss Button */}
          <button
            type="button"
            onClick={() => onReject(pathway.pathway_id)}
            className="p-1.5 text-muted-foreground hover:text-destructive rounded-md hover:bg-muted/60 transition-colors"
            title={t("recommendations.action.notRelevant")}
            aria-label={t("recommendations.action.notRelevant")}
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Pathway Title & Description */}
      <div className="mt-4">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          {title}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {/* Why This Matches You (Explainable Rationale) */}
      {match_reasons.length > 0 && (
        <div className="mt-4 rounded-lg bg-primary/[0.04] border border-primary/15 p-3.5">
          <p className="text-xs font-semibold text-primary uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="size-3.5" />
            {isTe ? "మీ ప్రొఫైల్‌తో సరిపోలిక కారణాలు" : "Why this matches your profile"}
          </p>
          <ul className="mt-2 space-y-1.5">
            {match_reasons.map((r, i) => (
              <li key={i} className="text-xs text-foreground/90 flex items-start gap-2">
                <span className="size-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
                <span>
                  <strong>{isTe ? r.title_te : r.title}:</strong> {isTe ? r.description_te : r.description}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Skills Summary Grid */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {/* Demonstrated Skills */}
        <div className="rounded-lg border border-border/80 bg-background/80 p-3">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 mb-2">
            <CheckCircle2 className="size-3.5" />
            {t("recommendations.section.demonstrated")} ({demonstrated_skills.length})
          </p>
          {demonstrated_skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {demonstrated_skills.map((s) => (
                <span
                  key={s.skill_id}
                  className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:text-emerald-200 border border-emerald-500/20"
                >
                  <CheckCircle2 className="size-3 shrink-0" />
                  {isTe ? s.name_te : s.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              {isTe ? "ఇంకా నైపుణ్యాలు నిర్ధారించబడలేదు." : "No confirmed skills yet."}
            </p>
          )}
        </div>

        {/* Key Skill Gaps to Build */}
        <div className="rounded-lg border border-border/80 bg-background/80 p-3">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-1.5 mb-2">
            <Target className="size-3.5" />
            {t("recommendations.section.gaps")} ({skill_gaps.length})
          </p>
          {skill_gaps.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {skill_gaps.map((s) => (
                <span
                  key={s.skill_id}
                  className="inline-flex items-center gap-1 rounded bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-800 dark:text-blue-200 border border-blue-500/20"
                >
                  <span className="size-1 rounded-full bg-blue-500" />
                  {isTe ? s.name_te : s.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {isTe ? "అన్ని ప్రాథమిక నైపుణ్యాలు సరిపోయాయి!" : "All required core skills demonstrated!"}
            </p>
          )}
        </div>
      </div>

      {/* Uncertain Skills Warning If Any */}
      {uncertain_skills.length > 0 && (
        <div className="mt-3 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
            <AlertCircle className="size-4 shrink-0 text-amber-600" />
            <span>
              {isTe
                ? `ఈ మార్గంలో ${uncertain_skills.length} నైపుణ్యాలు నిర్ధారణ కోసం వేచి ఉన్నాయి.`
                : `${uncertain_skills.length} related skill(s) need confirmation to prove proficiency.`}
            </span>
          </div>
          <ButtonLink
            to="/skill-gaps"
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-amber-900 dark:text-amber-100 hover:bg-amber-500/20"
          >
            {t("skills.action.confirm")}
          </ButtonLink>
        </div>
      )}

      {/* Suggested Next Step Callout */}
      <div className="mt-4 p-3.5 rounded-lg bg-muted/60 border border-border flex items-start gap-3">
        <ArrowRight className="size-4 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-foreground">
            {t("recommendations.section.nextStep")}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
            {nextStep}
          </p>
        </div>
      </div>

      {/* Expandable Typical Activities Details */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-border/70 space-y-3 animate-in fade-in">
          <div>
            <p className="text-xs font-semibold text-foreground uppercase tracking-wide">
              {t("recommendations.section.activities")}
            </p>
            <ul className="mt-2 space-y-1.5">
              {(isTe ? pathway.typical_activities_te || pathway.typical_activities : pathway.typical_activities)?.map(
                (act, idx) => (
                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>{act}</span>
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="p-2.5 rounded-md bg-muted/40 border border-border/60 text-[11px] text-muted-foreground flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary shrink-0" />
            <span>{t("recommendations.notice.prototype")}</span>
          </div>
        </div>
      )}

      {/* Card Footer Actions */}
      <div className="mt-5 pt-3.5 border-t border-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {/* TTS Audio Readout Button */}
          <Button
            type="button"
            variant={isSpeaking ? "default" : "secondary"}
            size="sm"
            onClick={handleSpeechToggle}
            className={cn("h-9 px-3 text-xs", isSpeaking && "bg-purple-600 hover:bg-purple-700 text-white animate-pulse")}
            title={isSpeaking ? t("recommendations.action.stop") : t("recommendations.action.listen")}
          >
            {isSpeaking ? (
              <Square className="size-3.5 mr-1.5 fill-current" />
            ) : (
              <Volume2 className="size-3.5 mr-1.5" />
            )}
            <span>
              {isSpeaking ? t("recommendations.action.stop") : t("recommendations.action.listen")}
            </span>
          </Button>

          {/* Toggle Details Button */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowDetails(!showDetails)}
            className="h-9 px-3 text-xs text-muted-foreground hover:text-foreground"
          >
            {showDetails ? (
              <>
                <ChevronUp className="size-3.5 mr-1" />
                <span>{isTe ? "వివరాలు దాచు" : "Hide Details"}</span>
              </>
            ) : (
              <>
                <ChevronDown className="size-3.5 mr-1" />
                <span>{t("recommendations.action.viewDetails")}</span>
              </>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Direct Link to Skill Gaps for this pathway */}
          <ButtonLink
            to="/skill-gaps"
            variant="ghost"
            size="sm"
            className="h-9 px-3 text-xs font-medium"
          >
            <Target className="size-3.5 mr-1.5" />
            <span>{t("recommendations.action.viewGaps")}</span>
          </ButtonLink>

          {/* Direct Link to Personalized Learning Path for this pathway */}
          <ButtonLink
            to={`/learning-path?pathway=${pathway.pathway_id}`}
            size="sm"
            className="h-9 px-3 text-xs font-medium"
          >
            <BookOpen className="size-3.5 mr-1.5 text-primary" />
            <span>{t("studentNav.learningPath")}</span>
          </ButtonLink>

          {/* Direct Link to NSQF Qualifications for this pathway */}
          <ButtonLink
            to={`/learning-path?pathway=${pathway.pathway_id}&tab=nsqf`}
            variant="ghost"
            size="sm"
            className="h-9 px-3 text-xs font-medium"
          >
            <Award className="size-3.5 mr-1.5 text-amber-500" />
            <span>{t("recommendations.action.viewQualifications")}</span>
          </ButtonLink>

          {/* Direct Link to Local Opportunities for this pathway */}
          <ButtonLink
            to={`/opportunities?pathway=${pathway.pathway_id}`}
            variant="ghost"
            size="sm"
            className="h-9 px-3 text-xs font-medium"
          >
            <Briefcase className="size-3.5 mr-1.5 text-blue-500" />
            <span>{isTe ? "స్థానిక అవకాశాలు" : "Local Opportunities"}</span>
          </ButtonLink>
        </div>
      </div>
    </Card>
  );
}
