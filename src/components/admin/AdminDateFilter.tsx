/**
 * LIFEPath AI — Admin Date Range Filter Component (Module 13)
 *
 * Controls time filtering across analytics cards and charts with presets
 * (7 days, 30 days, All time, Custom range) and ISO date boundaries.
 */

import { useState } from "react";
import { Calendar, Check, Filter } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { AdminDateRangePreset } from "@/types/admin";
import { cn } from "@/lib/utils";

interface AdminDateFilterProps {
  preset: AdminDateRangePreset;
  startDate: string;
  endDate: string;
  onRangeChange: (preset: AdminDateRangePreset, startDate?: string, endDate?: string) => void;
}

export function AdminDateFilter({
  preset,
  startDate,
  endDate,
  onRangeChange,
}: AdminDateFilterProps) {
  const { t, language } = useLanguage();
  const [customStart, setCustomStart] = useState(startDate);
  const [customEnd, setCustomEnd] = useState(endDate);
  const [showCustomInputs, setShowCustomInputs] = useState(preset === "custom");

  const presets: { id: AdminDateRangePreset; label: string }[] = [
    { id: "7d", label: t("admin.filter.7d") },
    { id: "30d", label: t("admin.filter.30d") },
    { id: "all", label: t("admin.filter.all") },
    { id: "custom", label: t("admin.filter.custom") },
  ];

  const handleSelectPreset = (p: AdminDateRangePreset) => {
    if (p === "custom") {
      setShowCustomInputs(true);
    } else {
      setShowCustomInputs(false);
      onRangeChange(p);
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customStart || !customEnd) return;
    onRangeChange("custom", customStart, customEnd);
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:p-4 shadow-sm md:flex-row md:items-center md:justify-between">
      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t("admin.filter.label")}>
        <span className="text-xs font-semibold text-muted-foreground mr-1 flex items-center gap-1">
          <Calendar className="size-3.5" aria-hidden="true" />
          <span>{t("admin.filter.period")}:</span>
        </span>

        {presets.map((p) => {
          const isSelected = preset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPreset(p.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isSelected
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground border border-border"
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Custom Date Inputs */}
      {showCustomInputs ? (
        <form onSubmit={handleApplyCustom} className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
            className="rounded-lg border border-input bg-background px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            aria-label={t("admin.filter.startDate")}
          />
          <span className="text-xs text-muted-foreground">to</span>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="rounded-lg border border-input bg-background px-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            aria-label={t("admin.filter.endDate")}
          />
          <button
            type="submit"
            className="rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground hover:bg-accent/90"
          >
            {t("admin.filter.apply")}
          </button>
        </form>
      ) : (
        <div className="text-xs text-muted-foreground text-right">
          <span>
            {t("admin.filter.activeRange")}:{" "}
            <strong className="text-foreground">{startDate}</strong> —{" "}
            <strong className="text-foreground">{endDate}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
