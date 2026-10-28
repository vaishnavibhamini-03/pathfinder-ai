/**
 * LIFEPath AI — Opportunity Safety Notice Component (Module 12)
 *
 * Prominently warns users regarding employment scams, non-payment rules,
 * verification on official government domains, and informational boundaries.
 */

import { ShieldAlert, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function OpportunitySafetyNotice() {
  const { t, language } = useLanguage();
  const isTe = language === "te";

  return (
    <div
      role="region"
      aria-label={t("opportunities.safety.title")}
      className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 sm:p-5 text-foreground shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-400">
          <ShieldAlert className="size-5" aria-hidden="true" />
        </span>

        <div className="flex-1 space-y-2 text-sm leading-relaxed">
          <h2 className="font-semibold text-base text-amber-900 dark:text-amber-200">
            {t("opportunities.safety.heading")}
          </h2>

          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            <li>
              <strong className="text-foreground">
                {isTe ? "ఎప్పుడూ డబ్బులు చెల్లించవద్దు: " : "Never Pay for Job Offers: "}
              </strong>
              {t("opportunities.safety.noFeeRule")}
            </li>
            <li>
              <strong className="text-foreground">
                {isTe ? "అధికారిక వెబ్‌సైట్లలో మాత్రమే ధృవీకరించుకోండి: " : "Verify Official Domains: "}
              </strong>
              {t("opportunities.safety.verifyDomainRule")}
            </li>
            <li>
              <strong className="text-foreground">
                {isTe ? "సమాచార పరిమితి: " : "Informational Boundary: "}
              </strong>
              {t("opportunities.safety.discoveryOnlyRule")}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
