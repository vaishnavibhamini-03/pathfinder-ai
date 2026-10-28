/**
 * LIFEPath AI — Admin Access Denied (403 Forbidden) Component (Module 13)
 *
 * Renders an accessible, clear access denial screen when an ordinary student
 * or unauthorized visitor attempts to view administrative analytics.
 */

import { ShieldX, ArrowLeft, LogIn } from "lucide-react";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";

export function AdminAccessDenied() {
  const { t, language } = useLanguage();
  const isTe = language === "te";

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 text-center">
      <Card className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-8 sm:p-12 shadow-sm space-y-6">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
          <ShieldX className="size-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
            HTTP 403 Forbidden
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("admin.denied.title")}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-lg mx-auto">
            {t("admin.denied.message")}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-4 text-xs text-muted-foreground text-left space-y-1.5">
          <p className="font-semibold text-foreground">
            {isTe ? "భద్రతా విధానం & యాక్సెస్ నియమాలు:" : "Security & Role Policy:"}
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>
              {isTe
                ? "అడ్మిన్ డాష్‌బోర్డ్ కేవలం అధీకృత నిర్వాహకులకు మాత్రమే పరిమితం చేయబడింది."
                : "The administrative dashboard is strictly restricted to authorized system administrators."}
            </li>
            <li>
              {isTe
                ? "సాధారణ విద్యార్థి లేదా కౌన్సిలర్ ఖాతాలు విశ్లేషణల సమాచారాన్ని వీక్షించలేవు."
                : "Ordinary student and learner accounts cannot query aggregate system analytics or user registries."}
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <ButtonLink to="/dashboard" variant="secondary" size="md">
            <ArrowLeft className="size-4 mr-2" />
            {t("admin.denied.returnHome")}
          </ButtonLink>
          <ButtonLink to="/login" variant="default" size="md">
            <LogIn className="size-4 mr-2" />
            {t("admin.denied.signInAsAdmin")}
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
