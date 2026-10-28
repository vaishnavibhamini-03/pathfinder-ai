/**
 * LIFEPath AI — NSQF Qualification Card Component (Module 10)
 *
 * Displays an NSQF qualification record aligned to the learner's pathway,
 * presenting official parameters (code, level, awarding body, duration, source link),
 * verification status badges, and skill coverage breakdown.
 */

import { useState } from "react";
import {
  Award,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Building,
  CheckCircle2,
  Target,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { QualificationAlignmentResult } from "@/types/nsqf";
import { cn } from "@/lib/utils";

interface NsqfQualificationCardProps {
  alignment: QualificationAlignmentResult;
}

export function NsqfQualificationCard({ alignment }: NsqfQualificationCardProps) {
  const { t, language } = useLanguage();
  const [showFullSkills, setShowFullSkills] = useState(false);

  const isTe = language === "te";
  const { qualification, relevance_score, match_reasons, match_reasons_te } = alignment;

  const title = isTe && qualification.qualification_title_te ? qualification.qualification_title_te : qualification.qualification_title;
  const sector = isTe && qualification.sector_te ? qualification.sector_te : qualification.sector;
  const reasons = isTe && match_reasons_te ? match_reasons_te : match_reasons;

  const isExpired = qualification.verification_status === "expired";
  const isNeedsVerification = qualification.verification_status === "needs_verification";
  const isVerified = qualification.verification_status === "verified";

  return (
    <Card
      className={cn(
        "rounded-xl p-5 sm:p-6 transition-all border",
        isExpired
          ? "border-destructive/40 bg-destructive/[0.02]"
          : "border-border hover:border-primary/40"
      )}
      as="article"
    >
      {/* Top Header: Verification Status & Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Official Verification Status Badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide",
              isVerified && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30",
              isNeedsVerification && "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30",
              isExpired && "bg-destructive/15 text-destructive dark:text-destructive border border-destructive/30"
            )}
          >
            {isExpired ? (
              <AlertTriangle className="size-3.5 text-destructive" />
            ) : isVerified ? (
              <ShieldCheck className="size-3.5 text-emerald-600" />
            ) : (
              <Clock className="size-3.5 text-amber-600" />
            )}
            <span>
              {isExpired
                ? t("nsqf.badge.expired")
                : isVerified
                ? t("nsqf.badge.verified")
                : t("nsqf.badge.needs_verification")}
            </span>
          </span>

          {/* NSQF Level Badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border",
              qualification.nsqf_level
                ? "bg-primary/10 text-primary border-primary/20"
                : "bg-muted text-muted-foreground border-border/60"
            )}
          >
            <Award className="size-3.5" />
            <span>
              {qualification.nsqf_level
                ? `${t("nsqf.level")} ${qualification.nsqf_level}`
                : t("nsqf.levelPending")}
            </span>
          </span>

          {/* Qualification Code Badge */}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-muted text-xs font-medium text-foreground border border-border/60 font-mono">
            {qualification.qualification_code || t("nsqf.codePending")}
          </span>
        </div>

        {/* Sector Tag */}
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-muted/60 text-xs text-muted-foreground border border-border/50">
          <Building className="size-3" />
          {sector}
        </span>
      </div>

      {/* Qualification Title & Awarding Body */}
      <div className="mt-4">
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          {title}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {qualification.awarding_body && (
            <span>
              <strong>{t("nsqf.awardingBody")}:</strong> {qualification.awarding_body}
            </span>
          )}
          {qualification.duration_hours && (
            <span>
              <strong>{t("nsqf.duration")}:</strong> {qualification.duration_hours} {t("nsqf.durationHours")}
            </span>
          )}
          {qualification.validity_end_date && (
            <span className={cn(isExpired && "text-destructive font-semibold")}>
              <strong>{t("nsqf.validity")}:</strong> {qualification.validity_end_date}
              {isExpired && (isTe ? " (కాలం ముగిసినది)" : " (Past validity)")}
            </span>
          )}
        </div>
      </div>

      {/* Expired Warning Notice if Applicable */}
      {isExpired && (
        <div className="mt-3.5 p-3 rounded-lg bg-destructive/10 border border-destructive/25 text-xs text-destructive flex items-start gap-2.5">
          <AlertTriangle className="size-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {isTe
              ? "గమనిక: ఈ అర్హత చెల్లుబాటు తేదీ ముగిసింది. NQR రిజిస్టర్‌లో కొత్త వెర్షన్ ద్వారా పునరుద్ధరించబడిందో లేదో అధికారికంగా తనిఖీ చేయకుండా దీనిని ప్రస్తుత ప్రమాణంగా పరిగణించరాదు."
              : "Important Notice: The documented validity period for this qualification has passed. Do not treat it as a current official standard without verifying updated NQR renewal status."}
          </p>
        </div>
      )}

      {/* Why This Matches Pathway */}
      <div className="mt-4 rounded-lg bg-primary/[0.04] border border-primary/15 p-3.5">
        <p className="text-xs font-semibold text-primary uppercase tracking-wider">
          {t("nsqf.whyMatches")}
        </p>
        <ul className="mt-2 space-y-1">
          {reasons.map((r, idx) => (
            <li key={idx} className="text-xs text-foreground/90 flex items-start gap-2">
              <span className="size-1.5 rounded-full bg-primary shrink-0 mt-1.5" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Required Skill Alignment Coverage Meter */}
      {alignment.required_coverage_percentage !== null && (
        <div className="mt-4 p-3.5 rounded-lg border border-border/80 bg-background/80">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-foreground">
              <Target className="size-3.5 text-primary" />
              {t("nsqf.coverage")}
            </span>
            <span className="text-primary font-bold">
              {alignment.required_demonstrated_count} / {alignment.required_skills_count} ({alignment.required_coverage_percentage}%)
            </span>
          </div>

          <div className="mt-2 h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                alignment.required_coverage_percentage >= 75
                  ? "bg-emerald-500"
                  : alignment.required_coverage_percentage >= 40
                  ? "bg-blue-500"
                  : "bg-amber-500"
              )}
              style={{ width: `${Math.max(alignment.required_coverage_percentage, 5)}%` }}
            />
          </div>

          <p className="mt-2 text-[11px] text-muted-foreground leading-relaxed flex items-center gap-1">
            <Info className="size-3 shrink-0" />
            <span>{t("nsqf.coverageNotice")}</span>
          </p>
        </div>
      )}

      {/* Skills Breakdown Grid */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {/* Demonstrated Skills */}
        <div className="rounded-lg border border-border/70 p-3 bg-background">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 mb-2">
            <CheckCircle2 className="size-3.5" />
            {t("nsqf.demonstrated")} ({alignment.demonstrated_skills.length})
          </p>
          {alignment.demonstrated_skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {alignment.demonstrated_skills.map((s, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-800 dark:text-emerald-200 border border-emerald-500/20"
                >
                  <CheckCircle2 className="size-3 shrink-0" />
                  {s.skill_name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              {isTe ? "ఇంకా నైపుణ్యాలు నిర్ధారించబడలేదు." : "No confirmed skills recorded yet."}
            </p>
          )}
        </div>

        {/* Key Skills to Learn / Gaps */}
        <div className="rounded-lg border border-border/70 p-3 bg-background">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-1.5 mb-2">
            <Target className="size-3.5" />
            {t("nsqf.gaps")} ({alignment.not_demonstrated_skills.length})
          </p>
          {alignment.not_demonstrated_skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {alignment.not_demonstrated_skills.map((s, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded bg-blue-500/10 px-2 py-0.5 text-xs text-blue-800 dark:text-blue-200 border border-blue-500/20"
                >
                  <span className="size-1 rounded-full bg-blue-500" />
                  {s.skill_name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {isTe ? "అన్ని ప్రాథమిక అంశాలు సరిపోయాయి!" : "All required core topics demonstrated!"}
            </p>
          )}
        </div>
      </div>

      {/* Optional Skills & Confirmation Details (Expandable) */}
      {(alignment.optional_skills.length > 0 || alignment.needs_confirmation_skills.length > 0 || showFullSkills) && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowFullSkills(!showFullSkills)}
            className="text-xs text-primary font-medium hover:underline inline-flex items-center gap-1"
          >
            {showFullSkills ? (
              <>
                <ChevronUp className="size-3.5" />
                <span>{isTe ? "అదనపు వివరాలు దాచు" : "Hide additional skill details"}</span>
              </>
            ) : (
              <>
                <ChevronDown className="size-3.5" />
                <span>{isTe ? "ఐచ్ఛిక & ధృవీకరణ అంశాలను చూడండి" : "View optional topics & pending confirmations"}</span>
              </>
            )}
          </button>

          {showFullSkills && (
            <div className="mt-3 pt-3 border-t border-border/70 space-y-3 animate-in fade-in">
              {alignment.needs_confirmation_skills.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 mb-1.5 flex items-center gap-1">
                    <Clock className="size-3" />
                    {t("nsqf.needsConfirmation")} ({alignment.needs_confirmation_skills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {alignment.needs_confirmation_skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-amber-500/10 px-2 py-0.5 text-xs text-amber-800 dark:text-amber-200 border border-amber-500/20"
                      >
                        {s.skill_name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {alignment.optional_skills.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1.5">
                    {t("nsqf.optional")} ({alignment.optional_skills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {alignment.optional_skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground border border-border/50"
                      >
                        {s.skill_name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer: Official Registry Link & Certification Notice */}
      <div className="mt-5 pt-3.5 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <ShieldCheck className="size-4 text-primary shrink-0" />
          <span>{isTe ? "సమాచార మార్గదర్శకత్వం కొరకు మాత్రమే." : "Informational alignment only."}</span>
        </div>

        {qualification.official_source_url && (
          <a
            href={qualification.official_source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
          >
            <span>{t("nsqf.officialSource")}</span>
            <ExternalLink className="size-3.5" />
          </a>
        )}
      </div>
    </Card>
  );
}
