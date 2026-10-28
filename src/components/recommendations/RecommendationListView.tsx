/**
 * LIFEPath AI — Recommendation List View (Module 9)
 *
 * Renders the filterable list of pathway recommendations,
 * manages speech synthesis state, shortlisting, and rejections.
 */

import { useState } from "react";
import {
  Sparkles,
  Star,
  CheckCircle2,
  AlertCircle,
  Filter,
  RotateCcw,
  BookOpen,
  Info,
  ShieldCheck,
} from "lucide-react";
import { ButtonLink, Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import type { PathwayRecommendation } from "@/types/recommendations";
import { RecommendationCard } from "./RecommendationCard";

interface RecommendationListViewProps {
  recommendations: PathwayRecommendation[];
  shortlistedCount: number;
  rejectedPathwayIds: string[];
  onShortlistToggle: (pathwayId: string) => void;
  onReject: (pathwayId: string) => void;
  onUndoReject: (pathwayId: string) => void;
}

type FilterTab = "all" | "explore_now" | "consider_after_training" | "needs_verification" | "shortlisted";

export function RecommendationListView({
  recommendations,
  shortlistedCount,
  rejectedPathwayIds,
  onShortlistToggle,
  onReject,
  onUndoReject,
}: RecommendationListViewProps) {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const isTe = language === "te";

  // Connect existing Module 5 text-to-speech hook
  const { isSpeaking, currentMessageId, speak, stop } = useSpeechSynthesis({ language });

  // Filter recommendations based on active tab
  const filtered = recommendations.filter((r) => {
    if (activeTab === "all") return true;
    if (activeTab === "shortlisted") return r.is_shortlisted;
    if (activeTab === "explore_now") return r.suitability === "explore_now";
    if (activeTab === "consider_after_training") return r.suitability === "consider_after_training";
    if (activeTab === "needs_verification") return r.suitability === "needs_verification";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Recommendation filters">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "all"}
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              activeTab === "all"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {t("recommendations.filter.all")} ({recommendations.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "explore_now"}
            onClick={() => setActiveTab("explore_now")}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              activeTab === "explore_now"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {t("recommendations.filter.exploreNow")}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "consider_after_training"}
            onClick={() => setActiveTab("consider_after_training")}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              activeTab === "consider_after_training"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {t("recommendations.filter.afterTraining")}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "needs_verification"}
            onClick={() => setActiveTab("needs_verification")}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              activeTab === "needs_verification"
                ? "bg-amber-600 text-white shadow-sm"
                : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {t("recommendations.filter.needsVerification")}
          </button>

          {shortlistedCount > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "shortlisted"}
              onClick={() => setActiveTab("shortlisted")}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === "shortlisted"
                  ? "bg-amber-500 text-white shadow-sm"
                  : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Star className="size-3.5 fill-current" />
              <span>{t("recommendations.filter.shortlisted")} ({shortlistedCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Undo Banner for Rejected Pathways */}
      {rejectedPathwayIds.length > 0 && (
        <div className="p-3 rounded-lg bg-muted/60 border border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {isTe
              ? `${rejectedPathwayIds.length} మార్గం(లు) దాచబడ్డాయి.`
              : `${rejectedPathwayIds.length} recommendation(s) marked not relevant.`}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onUndoReject(rejectedPathwayIds[rejectedPathwayIds.length - 1]!)}
            className="h-7 text-xs text-primary hover:underline"
          >
            <RotateCcw className="size-3 mr-1" />
            {t("recommendations.action.undo")}
          </Button>
        </div>
      )}

      {/* List of Recommendations */}
      {filtered.length > 0 ? (
        <div className="space-y-5">
          {filtered.map((rec) => (
            <RecommendationCard
              key={rec.pathway_id}
              recommendation={rec}
              onShortlistToggle={onShortlistToggle}
              onReject={onReject}
              isSpeaking={isSpeaking && currentMessageId === rec.pathway_id}
              onSpeak={speak}
              onStopSpeak={stop}
            />
          ))}
        </div>
      ) : (
        <Card className="rounded-xl p-8 sm:p-12 text-center" as="section">
          <div className="mx-auto max-w-md space-y-3">
            <span className="grid size-12 mx-auto place-items-center rounded-xl bg-muted text-muted-foreground">
              <Filter className="size-6" />
            </span>
            <h3 className="text-lg font-semibold">
              {isTe ? "ఈ వర్గంలో మార్గాలు లేవు" : "No Pathways in this Category"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {isTe
                ? "అన్ని సిఫార్సులను చూడటానికి 'అన్ని సిఫార్సులు' ట్యాబ్‌ను ఎంచుకోండి."
                : "Select 'All Recommendations' to explore the full list of matched pathways."}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setActiveTab("all")}
              className="mt-2"
            >
              {t("recommendations.filter.all")}
            </Button>
          </div>
        </Card>
      )}

      {/* Educational Prototype Notice */}
      <div className="p-4 rounded-xl bg-muted/30 border border-border text-xs text-muted-foreground flex items-start gap-3">
        <ShieldCheck className="size-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-foreground">
            {isTe ? "ప్రాంతీయ నైపుణ్యాల ప్రదర్శన గమనిక" : "Regional Skilling Demonstration Notice"}
          </p>
          <p className="leading-relaxed">
            {isTe
              ? "ఈ సిఫార్సులు ఆంధ్రప్రదేశ్ & తెలంగాణ ప్రాంతీయ నైపుణ్యాల ఆధారంగా రూపొందించబడ్డాయి. అధికారిక NSQF సర్టిఫికేషన్ మరియు అర్హత గుర్తింపులు మాడ్యూల్ 10 ద్వారా అనుసంధానించబడతాయి."
              : "These pathways are prototype demonstration entries representing Andhra Pradesh & Telangana skilling contexts. Official NSQF qualification alignment and national certification register linkages will be integrated in Module 10."}
          </p>
        </div>
      </div>
    </div>
  );
}
