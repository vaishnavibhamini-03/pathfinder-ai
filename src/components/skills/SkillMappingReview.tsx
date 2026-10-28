import { useState } from "react";
import {
  Check,
  X,
  Plus,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Tag,
  Wrench,
  Search,
  Filter,
} from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/translations";
import type { MappedSkillRecord, SkillCategory } from "@/types/skills";
import { SKILL_CATEGORIES } from "@/services/skillCatalog";
import { matchCanonicalSkill } from "@/services/skillNormalizationService";
import { cn } from "@/lib/utils";

interface SkillMappingReviewProps {
  skills: MappedSkillRecord[];
  onConfirmSkill: (skillId: string) => Promise<void> | void;
  onRejectSkill: (skillId: string) => Promise<void> | void;
  onAddSkill: (newSkill: MappedSkillRecord) => Promise<void> | void;
  userId: string;
  readOnly?: boolean;
}

export function SkillMappingReview({
  skills,
  onConfirmSkill,
  onRejectSkill,
  onAddSkill,
  userId,
  readOnly = false,
}: SkillMappingReviewProps) {
  const { t, language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [newSkillText, setNewSkillText] = useState("");
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const isTe = language === "te";

  // Filter skills
  const filteredSkills = skills.filter((s) => {
    if (s.confirmation_status === "rejected") return false;
    if (selectedCategory !== "all" && s.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = s.canonical_name.toLowerCase().includes(q) || (s.canonical_name_te && s.canonical_name_te.includes(q));
      const matchOrig = s.original_term.toLowerCase().includes(q);
      const matchEvid = s.evidence.toLowerCase().includes(q);
      return matchName || matchOrig || matchEvid;
    }
    return true;
  });

  const confirmedCount = skills.filter((s) => s.confirmation_status === "confirmed").length;
  const inferredCount = skills.filter((s) => s.source_type === "inferred" && s.confirmation_status === "pending").length;

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const term = newSkillText.trim();
    if (!term) return;

    const matched = matchCanonicalSkill(term, language);
    const newRecord: MappedSkillRecord = {
      id: `manual-${userId}-${Date.now()}`,
      skill_id: matched?.skill_id || `sk-user-${Date.now()}`,
      user_id: userId,
      original_term: term,
      canonical_name: matched?.canonical_name || term,
      canonical_name_te: matched?.canonical_name_te || term,
      category: matched?.category || "other_occupational",
      description: matched?.description || `Added manually: ${term}`,
      description_te: matched?.description_te || term,
      evidence: isTe ? "వినియోగదారు నేరుగా జోడించారు" : "Added directly by learner",
      source_type: "explicit",
      confidence: 1.0,
      language,
      confirmation_status: "confirmed",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    void onAddSkill(newRecord);
    setNewSkillText("");
    setActionNotice(isTe ? `నైపుణ్యం "${newRecord.canonical_name_te || newRecord.canonical_name}" జోడించబడింది` : `Skill "${newRecord.canonical_name}" added`);
    setTimeout(() => setActionNotice(null), 3000);
  };

  return (
    <Card className="rounded-lg p-5 sm:p-6" as="section">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
              <Wrench className="size-5" />
            </span>
            <h2 className="text-xl font-semibold text-foreground">{t("skills.title")}</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{t("skills.subtitle")}</p>
        </div>

        {/* Counts summary pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-muted text-foreground border border-border">
            <span className="font-semibold text-primary">{skills.length}</span> {t("skills.count")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
            <CheckCircle2 className="size-3.5" />
            <span>{confirmedCount} {t("skills.confirmedCount")}</span>
          </span>
          {inferredCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 animate-pulse">
              <Sparkles className="size-3.5" />
              <span>{inferredCount} {t("skills.inferredCount")}</span>
            </span>
          )}
        </div>
      </div>

      {/* Inferred Skills Action Notice */}
      {inferredCount > 0 && !readOnly && (
        <div className="mt-4 p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-start gap-2.5">
          <Sparkles className="size-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium">{t("skills.inferredNotice")}</p>
          </div>
        </div>
      )}

      {/* Action feedback toast */}
      {actionNotice && (
        <div className="mt-3 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="size-4" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Category Filters & Search */}
      <div className="mt-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isTe ? "నైపుణ్యాలను వెతకండి..." : "Search mapped skills..."}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground hidden sm:block" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-2 px-3 text-xs sm:text-sm rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">{t("skills.filter.all")}</option>
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`skills.category.${cat}` as TranslationKey)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Skills Grid */}
      {filteredSkills.length === 0 ? (
        <div className="mt-6 text-center py-10 px-4 rounded-lg border border-dashed border-border">
          <Wrench className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">{t("skills.empty")}</p>
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {filteredSkills.map((skill) => {
            const isConfirmed = skill.confirmation_status === "confirmed";
            const isInferred = skill.source_type === "inferred" && skill.confirmation_status === "pending";

            return (
              <div
                key={skill.skill_id}
                className={cn(
                  "p-4 rounded-lg border transition-all flex flex-col justify-between gap-3",
                  isInferred
                    ? "bg-amber-500/[0.04] border-amber-500/30 dark:bg-amber-500/[0.08]"
                    : "bg-background border-border hover:border-primary/40"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm sm:text-base text-foreground leading-snug">
                      {isTe && skill.canonical_name_te ? skill.canonical_name_te : skill.canonical_name}
                    </h3>

                    {/* Source Status Badge */}
                    <span
                      className={cn(
                        "shrink-0 inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium border",
                        skill.source_type === "explicit" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
                        isInferred && "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
                        skill.source_type === "confirmed" && "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20"
                      )}
                    >
                      {skill.source_type === "explicit" && <Check className="size-3" />}
                      {isInferred && <Sparkles className="size-3" />}
                      {skill.source_type === "confirmed" && <CheckCircle2 className="size-3" />}
                      <span>
                        {skill.source_type === "explicit"
                          ? t("skills.source.explicit")
                          : isInferred
                          ? t("skills.source.inferred")
                          : t("skills.source.confirmed")}
                      </span>
                    </span>
                  </div>

                  {/* Category Pill */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Tag className="size-3 text-primary" />
                      <span>{t(`skills.category.${skill.category}` as TranslationKey)}</span>
                    </span>
                    {skill.confidence !== null && (
                      <span className="text-[11px] text-muted-foreground/80">
                        • {t("skills.confidence")}: {Math.round(skill.confidence * 100)}%
                      </span>
                    )}
                  </div>

                  {/* Evidence explanation */}
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed bg-muted/40 p-2 rounded border border-border/50">
                    <span className="font-medium text-foreground">{t("skills.evidence")}:</span>{" "}
                    {skill.evidence}
                  </p>
                </div>

                {/* Interactive Controls */}
                {!readOnly && (
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
                    {isInferred ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void onConfirmSkill(skill.skill_id)}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors"
                        >
                          <Check className="size-3" />
                          <span>{t("skills.action.confirm")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onRejectSkill(skill.skill_id)}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
                        >
                          <X className="size-3" />
                          <span>{t("skills.action.reject")}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void onRejectSkill(skill.skill_id)}
                        className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                      >
                        {t("skills.action.remove")}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Skill Input */}
      {!readOnly && (
        <form onSubmit={handleManualAdd} className="mt-6 pt-5 border-t border-border flex items-center gap-2">
          <input
            type="text"
            value={newSkillText}
            onChange={(e) => setNewSkillText(e.target.value)}
            placeholder={t("skills.addPlaceholder")}
            className="flex-1 min-h-10 px-3.5 py-2 text-sm rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Button type="submit" size="sm" className="min-h-10 px-4">
            <Plus className="size-4 mr-1" />
            <span>{t("skills.action.add")}</span>
          </Button>
        </form>
      )}
    </Card>
  );
}
