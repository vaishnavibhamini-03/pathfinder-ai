/**
 * LIFEPath AI — Admin Metric Card Component (Module 13)
 *
 * Renders a single high-level summary metric with an icon, numeric counter,
 * explicit calculation formula explanation, and time window context.
 */

import { Info, type LucideIcon } from "lucide-react";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface AdminMetricCardProps {
  title: string;
  value: string | number;
  description: string;
  calculationDefinition: string;
  icon: LucideIcon;
  periodLabel?: string;
  colorScheme?: "blue" | "emerald" | "purple" | "amber" | "rose" | "indigo";
}

export function AdminMetricCard({
  title,
  value,
  description,
  calculationDefinition,
  icon: Icon,
  periodLabel,
  colorScheme = "blue",
}: AdminMetricCardProps) {
  const { language } = useLanguage();
  const isTe = language === "te";

  const colorStyles = {
    blue: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
    emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    purple: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
    amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
    rose: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
    indigo: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20",
  }[colorScheme];

  return (
    <Card className="flex flex-col justify-between rounded-xl border border-border p-5 shadow-sm transition-all hover:border-accent/40 hover:shadow-md">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className={cn("grid size-10 place-items-center rounded-lg border", colorStyles)}>
            <Icon className="size-5" aria-hidden="true" />
          </span>

          {periodLabel && (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground border border-border">
              {periodLabel}
            </span>
          )}
        </div>

        <div>
          <h3 className="text-xs sm:text-sm font-medium text-muted-foreground">
            {title}
          </h3>
          <p className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {value}
          </p>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {/* Explicit Calculation Definition / Formula */}
      <div className="mt-4 border-t border-border pt-3 flex items-start gap-1.5 text-[11px] text-muted-foreground/90">
        <Info className="size-3.5 shrink-0 text-muted-foreground mt-0.5" aria-hidden="true" />
        <div>
          <span className="font-semibold text-foreground/80">
            {isTe ? "లెక్కించే విధానం: " : "Definition: "}
          </span>
          <span>{calculationDefinition}</span>
        </div>
      </div>
    </Card>
  );
}
