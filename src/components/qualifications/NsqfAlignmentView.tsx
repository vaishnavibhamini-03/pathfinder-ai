/**
 * LIFEPath AI — NSQF Alignment View Component (Module 10)
 *
 * Renders the full NSQF qualification alignment interface for a selected pathway,
 * including official parameters, pathway switcher, verification status badges,
 * skill gap alignment, and official registry links.
 */

import { useState } from "react";
import {
  Award,
  ExternalLink,
  ShieldCheck,
  Search,
  Filter,
  Info,
  CheckCircle2,
  AlertCircle,
  Building,
} from "lucide-react";
import { ButtonLink, Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { LivelihoodPathway } from "@/types/skillGaps";
import type { MappedSkillRecord } from "@/types/skills";
import type { QualificationAlignmentResult } from "@/types/nsqf";
import {
  alignQualificationsToPathway,
  getNsqfRegistrySearchUrl,
  NSQF_REFERENCE_CATALOG,
} from "@/services/nsqfService";
import { NsqfQualificationCard } from "./NsqfQualificationCard";

interface NsqfAlignmentViewProps {
  userId: string;
  userSkills: MappedSkillRecord[];
  allPathways: LivelihoodPathway[];
  selectedPathway: LivelihoodPathway;
  onSelectPathway: (pathwayId: string) => void;
}

export function NsqfAlignmentView({
  userId,
  userSkills,
  allPathways,
  selectedPathway,
  onSelectPathway,
}: NsqfAlignmentViewProps) {
  const { t, language } = useLanguage();
  const [filterMode, setFilterMode] = useState<"all" | "verified" | "active">("all");

  const isTe = language === "te";

  // Run alignment engine for selected pathway
  const alignmentResults = alignQualificationsToPathway({
    userId,
    pathway: selectedPathway,
    userSkills,
    qualifications: NSQF_REFERENCE_CATALOG,
    language,
  });

  // Filter results
  const filtered = alignmentResults.filter((res) => {
    if (filterMode === "all") return true;
    if (filterMode === "verified") return res.qualification.verification_status === "verified";
    if (filterMode === "active") return res.qualification.verification_status !== "expired";
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Controls: Pathway Selector & Search NQR */}
      <Card className="rounded-xl p-5 border border-border bg-background" as="section">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <label
              htmlFor="pathway-nsqf-select"
              className="text-xs font-semibold text-primary uppercase tracking-wide flex items-center gap-1.5"
            >
              <Award className="size-3.5" />
              {t("nsqf.selectPathway")}
            </label>
            <select
              id="pathway-nsqf-select"
              value={selectedPathway.pathway_id}
              onChange={(e) => onSelectPathway(e.target.value)}
              className="w-full sm:max-w-md h-10 px-3.5 py-1.5 rounded-lg bg-background border border-border text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {allPathways.map((p) => (
                <option key={p.pathway_id} value={p.pathway_id}>
                  {isTe ? p.title_te : p.title} ({isTe ? p.sector_te : p.sector})
                </option>
              ))}
            </select>
          </div>

          {/* External Link to National Qualifications Register */}
          <div className="flex items-center gap-2">
            <a
              href={getNsqfRegistrySearchUrl(selectedPathway.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-muted text-xs font-semibold text-foreground border border-border hover:bg-muted/80 transition-colors"
            >
              <span>{t("nsqf.searchRegistry")}</span>
              <ExternalLink className="size-3.5 text-primary" />
            </a>
          </div>
        </div>
      </Card>

      {/* Educational Banner on NSQF Framework */}
      <div className="p-4 rounded-xl bg-primary/[0.04] border border-primary/20 flex items-start gap-3.5 text-xs text-foreground/90">
        <ShieldCheck className="size-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-primary">
            {isTe
              ? "జాతీయ నైపుణ్యాల అర్హతల ఫ్రేమ్‌వర్క్ (NSQF) గమనిక"
              : "National Skills Qualifications Framework (NSQF) Transparency Notice"}
          </p>
          <p className="leading-relaxed text-muted-foreground">
            {t("nsqf.disclaimer")}
          </p>
        </div>
      </div>

      {/* Results Header with Counts & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-foreground">
            {isTe
              ? `సరిపోలిన అర్హతలు (${filtered.length})`
              : `Aligned Qualifications (${filtered.length})`}
          </h2>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5" role="tablist">
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              filterMode === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {isTe ? "అన్నీ" : "All Records"} ({alignmentResults.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("active")}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              filterMode === "active"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {isTe ? "ప్రస్తుత అర్హతలు" : "Active Standards"}
          </button>
        </div>
      </div>

      {/* List of Qualification Cards or Informative Empty State */}
      {filtered.length > 0 ? (
        <div className="space-y-5">
          {filtered.map((item) => (
            <NsqfQualificationCard
              key={item.qualification.id}
              alignment={item}
            />
          ))}
        </div>
      ) : (
        <Card className="rounded-xl p-8 sm:p-12 text-center" as="section">
          <div className="mx-auto max-w-md space-y-3">
            <span className="grid size-12 mx-auto place-items-center rounded-xl bg-muted text-muted-foreground">
              <Award className="size-6" />
            </span>
            <h3 className="text-lg font-semibold">
              {t("nsqf.empty.title")}
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t("nsqf.empty.text")}
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <a
                href={getNsqfRegistrySearchUrl(selectedPathway.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90"
              >
                <span>{t("nsqf.searchRegistry")}</span>
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
