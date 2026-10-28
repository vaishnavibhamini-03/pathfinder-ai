import { ClipboardList, Route as RouteIcon, Sparkles, Target } from "lucide-react";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";
import { StudentLayout } from "@/components/student/StudentLayout";

const config = {
  recommendations: { icon: Sparkles, title: "recommendations.title", subtitle: "recommendations.subtitle", empty: "recommendations.empty", structure: ["recommendations.pathway", "recommendations.match", "recommendations.required", "recommendations.gaps", "recommendations.training", "recommendations.option"] },
  gaps: { icon: Target, title: "gaps.title", subtitle: "gaps.subtitle", empty: "gaps.empty", structure: ["gaps.current", "gaps.required", "gaps.gap", "gaps.learning"] },
  learning: { icon: RouteIcon, title: "learning.title", subtitle: "learning.subtitle", empty: "learning.empty", structure: ["learning.current", "learning.foundation", "learning.training", "learning.advanced", "learning.pathway"] },
} as const;

export function EmptyStudentPage({ type }: { type: keyof typeof config }) {
  const { t } = useLanguage(); const item = config[type]; const Icon = item.icon;
  return <StudentLayout><div className="mx-auto max-w-5xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10"><header><p className="text-sm font-semibold text-accent">LIFEPath AI</p><h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{t(item.title)}</h1><p className="mt-3 max-w-2xl text-muted-foreground">{t(item.subtitle)}</p></header><Card className="mt-8 rounded-lg p-6 sm:p-10"><div className="mx-auto max-w-2xl text-center"><span className="mx-auto grid size-14 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-7" aria-hidden="true" /></span><h2 className="mt-5 text-xl font-semibold">{t(item.empty)}</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t("empty.noResults")}</p><ButtonLink to="/assessment" className="mt-6"><ClipboardList className="size-4" aria-hidden="true" />{t("dashboard.startAssessment")}</ButtonLink></div><div className="mt-10 border-t border-border pt-8"><p className="text-xs font-semibold uppercase text-muted-foreground">{t("empty.futureStructure")}</p><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{item.structure.map((key) => <div key={key} className="rounded-lg bg-background px-4 py-3 text-sm text-muted-foreground ring-1 ring-border">{t(key as TranslationKey)}</div>)}</div></div></Card></div></StudentLayout>;
}
