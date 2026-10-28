<<<<<<< Updated upstream
/**
 * LIFEPath AI — Skill-Gap Analysis Service (Module 8)
 *
 * Implements transparent, rule-based comparison between a user's supported/confirmed
 * skills (Module 7) and the requirements of a selected livelihood pathway.
 *
 * Core Principles:
 * - Compares canonical skill identifiers and normalized terms, not display names alone.
 * - Distinguishes demonstrated, partially demonstrated, needs confirmation, and not yet demonstrated.
 * - Never claims a user definitely lacks an unmentioned skill — labels as "not yet demonstrated".
 * - Transparent prioritization based on requirement criticality and partial evidence.
 * - Bilingual support for English and Telugu.
 * - Resilient persistence with Row Level Security (RLS) and local cache fallback.
 */

import { supabase, isSupabaseConfigured } from "@/integrations/supabase";
import type { Language } from "@/translations";
import type { MappedSkillRecord } from "@/types/skills";
import type {
  LivelihoodPathway,
  PathwaySkillRequirement,
  ReadinessLevel,
  SkillGapAnalysisResult,
  SkillGapItem,
  SkillGapStatus,
  SkillGapSummary,
} from "@/types/skillGaps";
import { getPathwayById } from "./pathwayService";
import { getCanonicalSkillById } from "./skillCatalog";
import { matchCanonicalSkill } from "./skillNormalizationService";

const LOCAL_STORAGE_PREFIX = "lifepath_skill_gaps_";

/**
 * Compares user's Module 7 skills against a target pathway's requirements.
 */
export function analyzeSkillGaps(params: {
  userId: string;
  pathway: LivelihoodPathway | string | null | undefined;
  userSkills: MappedSkillRecord[];
  language?: Language;
}): SkillGapAnalysisResult {
  const { userId, userSkills, language = "en" } = params;
  const isTe = language === "te";

  // Resolve pathway object if a string ID was passed
  let pathway: LivelihoodPathway | undefined;
  if (typeof params.pathway === "string") {
    pathway = getPathwayById(params.pathway);
  } else if (params.pathway && typeof params.pathway === "object") {
    pathway = params.pathway;
  }

  // Handle missing or invalid pathway
  if (!pathway) {
    return {
      analysis_id: `gap-${userId}-none-${Date.now()}`,
      user_id: userId,
      pathway_id: "",
      pathway_title: isTe ? "ఎంపిక చేసిన మార్గం లేదు" : "No Pathway Selected",
      pathway_title_te: "ఎంపిక చేసిన మార్గం లేదు",
      pathway_sector: "",
      pathway_sector_te: "",
      timestamp: new Date().toISOString(),
      summary: {
        total_requirements: 0,
        mandatory_total: 0,
        mandatory_demonstrated: 0,
        mandatory_partially_demonstrated: 0,
        mandatory_needs_confirmation: 0,
        mandatory_missing: 0,
        optional_total: 0,
        optional_demonstrated: 0,
        readiness_percentage: 0,
        readiness_level: "early_stage",
      },
      items: [],
      demonstrated_skills: [],
      partially_demonstrated_skills: [],
      needs_confirmation_skills: [],
      missing_required_skills: [],
      optional_skills: [],
      recommended_priorities: [],
      error: "no_pathway_selected",
    };
  }

  // Handle pathway with no defined skills
  if (!pathway.skills || pathway.skills.length === 0) {
    return {
      analysis_id: `gap-${userId}-${pathway.pathway_id}-${Date.now()}`,
      user_id: userId,
      pathway_id: pathway.pathway_id,
      pathway_title: pathway.title,
      pathway_title_te: pathway.title_te,
      pathway_sector: pathway.sector,
      pathway_sector_te: pathway.sector_te,
      timestamp: new Date().toISOString(),
      summary: {
        total_requirements: 0,
        mandatory_total: 0,
        mandatory_demonstrated: 0,
        mandatory_partially_demonstrated: 0,
        mandatory_needs_confirmation: 0,
        mandatory_missing: 0,
        optional_total: 0,
        optional_demonstrated: 0,
        readiness_percentage: 0,
        readiness_level: "early_stage",
      },
      items: [],
      demonstrated_skills: [],
      partially_demonstrated_skills: [],
      needs_confirmation_skills: [],
      missing_required_skills: [],
      optional_skills: [],
      recommended_priorities: [],
      error: "incomplete_pathway_skills",
    };
  }

  // Filter out any rejected user skills
  const activeUserSkills = userSkills.filter(
    (s) => s.confirmation_status !== "rejected"
  );

  const items: SkillGapItem[] = [];

  for (const req of pathway.skills) {
    // 1. Check exact canonical skill_id match
    let matchedUserSkill = activeUserSkills.find(
      (s) => s.skill_id === req.skill_id
    );

    // 2. If no exact ID match, check normalized synonym/name match
    if (!matchedUserSkill) {
      matchedUserSkill = activeUserSkills.find((s) => {
        // Compare canonical definitions if user had a custom skill
        const userMatchedDef = matchCanonicalSkill(s.original_term, language);
        if (userMatchedDef && userMatchedDef.skill_id === req.skill_id) {
          return true;
        }
        return (
          s.canonical_name.toLowerCase() === req.name.toLowerCase() ||
          (req.name_te && s.canonical_name_te && s.canonical_name_te === req.name_te)
        );
      });
    }

    // Determine canonical details from catalog
    const catalogSkill = getCanonicalSkillById(req.skill_id);
    const canonicalName = catalogSkill?.canonical_name || req.name;
    const canonicalNameTe = catalogSkill?.canonical_name_te || req.name_te || req.name;

    let status: SkillGapStatus = "not_demonstrated";
    let statusLabel = isTe ? "ఇంకా ప్రదర్శించబడలేదు" : "Not Yet Demonstrated";
    let statusLabelTe = "ఇంకా ప్రదర్శించబడలేదు";
    let reason = "";
    let reasonTe = "";
    let priorityRank = 3;
    let learningPriority: "high" | "medium" | "low" | "none" = "none";
    let nextStepHint = "";
    let nextStepHintTe = "";

    if (matchedUserSkill) {
      const isConfirmed =
        matchedUserSkill.confirmation_status === "confirmed" ||
        matchedUserSkill.source_type === "explicit" ||
        matchedUserSkill.source_type === "confirmed";

      if (isConfirmed) {
        status = "demonstrated";
        statusLabel = isTe ? "ధృవీకరించబడింది" : "Demonstrated";
        statusLabelTe = "ధృవీకరించబడింది";
        reason = `Supported by profile evidence: "${matchedUserSkill.evidence || matchedUserSkill.original_term}"`;
        reasonTe = `ప్రొఫైల్ ఆధారాల ద్వారా ధృవీకరించబడింది: "${matchedUserSkill.evidence || matchedUserSkill.original_term}"`;
        priorityRank = 5;
        learningPriority = "none";
        nextStepHint = "Already demonstrated competency in your profile.";
        nextStepHintTe = "మీ ప్రొఫైల్‌లో ఇప్పటికే ఈ నైపుణ్యం ధృవీకరించబడింది.";
      } else if (
        matchedUserSkill.source_type === "inferred" &&
        matchedUserSkill.confirmation_status === "pending"
      ) {
        status = "needs_confirmation";
        statusLabel = isTe ? "నిర్ధారణ అవసరం" : "Needs Confirmation";
        statusLabelTe = "నిర్ధారణ అవసరం";
        reason = `Inferred from your background: "${matchedUserSkill.evidence || matchedUserSkill.original_term}". Please confirm if you have practical knowledge.`;
        reasonTe = `మీ అనుభవం ఆధారంగా సూచించబడింది: "${matchedUserSkill.evidence || matchedUserSkill.original_term}". మీకు ఈ అనుభవం ఉందో లేదో దయచేసి నిర్ధారించండి.`;
        priorityRank = req.requirement_type === "mandatory" ? 2 : 4;
        learningPriority = req.requirement_type === "mandatory" ? "medium" : "low";
        nextStepHint = "Click 'Confirm' if you know this skill, or mark for learning.";
        nextStepHintTe = "మీకు ఈ నైపుణ్యం తెలిస్తే 'నిర్ధారించు' క్లిక్ చేయండి లేదా నేర్చుకోవడానికి గుర్తించండి.";
      } else {
        status = "partially_demonstrated";
        statusLabel = isTe ? "పాక్షికంగా ప్రదర్శించబడింది" : "Partially Demonstrated";
        statusLabelTe = "పాక్షికంగా ప్రదర్శించబడింది";
        reason = `Some background evidence exists: "${matchedUserSkill.evidence || matchedUserSkill.original_term}", but full requirement is not yet established.`;
        reasonTe = `కొంత సంబంధిత అనుభవం ఉంది: "${matchedUserSkill.evidence || matchedUserSkill.original_term}", పూర్తి అర్హత ఇంకా నిరూపించబడలేదు.`;
        priorityRank = req.requirement_type === "mandatory" ? 2 : 4;
        learningPriority = req.requirement_type === "mandatory" ? "high" : "medium";
        nextStepHint = "Strengthen this competency with targeted practical practice.";
        nextStepHintTe = "ఆచరణాత్మక సాధన ద్వారా ఈ నైపుణ్యాన్ని మరింత మెరుగుపరచుకోండి.";
      }
    } else {
      // Skill not mentioned in profile
      status = "not_demonstrated";
      statusLabel = isTe ? "ఇంకా ప్రదర్శించబడలేదు" : "Not Yet Demonstrated";
      statusLabelTe = "ఇంకా ప్రదర్శించబడలేదు";
      reason = "No current evidence in profile. You may already know this skill, or you can develop it through practical training.";
      reasonTe = "మీ ప్రొఫైల్‌లో దీనికి సంబంధించిన ఆధారం లేదు. మీకు ఇది ముందే తెలిసి ఉండవచ్చు లేదా శిక్షణ ద్వారా నేర్చుకోవచ్చు.";
      priorityRank = req.requirement_type === "mandatory" ? 1 : 4;
      learningPriority = req.requirement_type === "mandatory" ? "high" : "low";
      nextStepHint =
        req.requirement_type === "mandatory"
          ? "Core required competency to acquire for this livelihood pathway."
          : "Optional / supplementary skill that adds value to this pathway.";
      nextStepHintTe =
        req.requirement_type === "mandatory"
          ? "ఈ ఉపాధి మార్గంలో రాణించడానికి ఇది తప్పనిసరి నైపుణ్యం."
          : "ఇది ఐచ్ఛిక నైపుణ్యం, నేర్చుకుంటే మరింత ప్రయోజనకరంగా ఉంటుంది.";
    }

    items.push({
      skill_id: req.skill_id,
      canonical_name: canonicalName,
      canonical_name_te: canonicalNameTe,
      category: req.category,
      requirement_type: req.requirement_type,
      status,
      status_label: statusLabel,
      status_label_te: statusLabelTe,
      matched_user_skill: matchedUserSkill,
      evidence: matchedUserSkill?.evidence,
      source_type: matchedUserSkill?.source_type,
      confirmation_status: matchedUserSkill?.confirmation_status,
      confidence: matchedUserSkill?.confidence,
      reason,
      reason_te: reasonTe,
      priority_rank: priorityRank,
      learning_priority: learningPriority,
      next_step_hint: nextStepHint,
      next_step_hint_te: nextStepHintTe,
    });
  }

  // Summary Metrics
  const mandatoryItems = items.filter((i) => i.requirement_type === "mandatory");
  const optionalItems = items.filter((i) => i.requirement_type === "optional");

  const mandatoryTotal = mandatoryItems.length;
  const mandatoryDemonstrated = mandatoryItems.filter(
    (i) => i.status === "demonstrated"
  ).length;
  const mandatoryPartially = mandatoryItems.filter(
    (i) => i.status === "partially_demonstrated"
  ).length;
  const mandatoryNeedsConf = mandatoryItems.filter(
    (i) => i.status === "needs_confirmation"
  ).length;
  const mandatoryMissing = mandatoryItems.filter(
    (i) => i.status === "not_demonstrated"
  ).length;

  const optionalTotal = optionalItems.length;
  const optionalDemonstrated = optionalItems.filter(
    (i) => i.status === "demonstrated"
  ).length;

  // Transparent readiness score based on mandatory requirements
  const readinessPercentage =
    mandatoryTotal > 0
      ? Math.round((mandatoryDemonstrated / mandatoryTotal) * 100)
      : 100;

  let readinessLevel: ReadinessLevel = "early_stage";
  if (readinessPercentage === 100) {
    readinessLevel = "ready";
  } else if (readinessPercentage >= 60) {
    readinessLevel = "near_ready";
  } else if (readinessPercentage >= 30) {
    readinessLevel = "developing";
  } else {
    readinessLevel = "early_stage";
  }

  const summary: SkillGapSummary = {
    total_requirements: items.length,
    mandatory_total: mandatoryTotal,
    mandatory_demonstrated: mandatoryDemonstrated,
    mandatory_partially_demonstrated: mandatoryPartially,
    mandatory_needs_confirmation: mandatoryNeedsConf,
    mandatory_missing: mandatoryMissing,
    optional_total: optionalTotal,
    optional_demonstrated: optionalDemonstrated,
    readiness_percentage: readinessPercentage,
    readiness_level: readinessLevel,
  };

  // Grouped slices
  const demonstratedSkills = items.filter((i) => i.status === "demonstrated");
  const partiallyDemonstratedSkills = items.filter(
    (i) => i.status === "partially_demonstrated"
  );
  const needsConfirmationSkills = items.filter(
    (i) => i.status === "needs_confirmation"
  );
  const missingRequiredSkills = items.filter(
    (i) => i.requirement_type === "mandatory" && i.status === "not_demonstrated"
  );
  const optionalSkillsList = items.filter((i) => i.requirement_type === "optional");

  // Sorted recommended priorities: High-priority gaps first, then needs confirmation, then optional
  const recommendedPriorities = [...items]
    .filter((i) => i.status !== "demonstrated")
    .sort((a, b) => a.priority_rank - b.priority_rank);

  return {
    analysis_id: `gap-${userId}-${pathway.pathway_id}-${Date.now()}`,
    user_id: userId,
    pathway_id: pathway.pathway_id,
    pathway_title: pathway.title,
    pathway_title_te: pathway.title_te,
    pathway_sector: pathway.sector,
    pathway_sector_te: pathway.sector_te,
    timestamp: new Date().toISOString(),
    summary,
    items,
    demonstrated_skills: demonstratedSkills,
    partially_demonstrated_skills: partiallyDemonstratedSkills,
    needs_confirmation_skills: needsConfirmationSkills,
    missing_required_skills: missingRequiredSkills,
    optional_skills: optionalSkillsList,
    recommended_priorities: recommendedPriorities,
  };
}

/**
 * Saves a skill gap analysis result to Supabase if configured,
 * or resiliently caches to localStorage.
 */
export async function saveSkillGapAnalysis(
  userId: string,
  result: SkillGapAnalysisResult
): Promise<{ ok: boolean; source: "supabase" | "local_fallback"; error?: string }> {
  if (!userId || !result.pathway_id) {
    return { ok: false, source: "local_fallback", error: "Missing userId or pathwayId" };
  }

  // 1. Always update local storage cache for instant offline responsiveness
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        `${LOCAL_STORAGE_PREFIX}${userId}_${result.pathway_id}`,
        JSON.stringify(result)
      );
    } catch {
      // Local storage quota exceeded or unavailable
    }
  }

  // 2. Persist to Supabase user_skill_gaps table if configured
  if (isSupabaseConfigured()) {
    try {
      const payload = {
        user_id: userId,
        pathway_id: result.pathway_id,
        pathway_title: result.pathway_title,
        readiness_percentage: result.summary.readiness_percentage,
        readiness_level: result.summary.readiness_level,
        summary: result.summary,
        items: result.items,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("user_skill_gaps" as any)
        .upsert(payload, { onConflict: "user_id,pathway_id" });

      if (!error) {
        return { ok: true, source: "supabase" };
      }
    } catch {
      // Gracefully fall back to local store
    }
  }

  return { ok: true, source: "local_fallback" };
}

/**
 * Loads the saved skill gap analysis for a user and pathway.
 */
export async function loadSkillGapAnalysis(
  userId: string,
  pathwayId: string
): Promise<SkillGapAnalysisResult | null> {
  if (!userId || !pathwayId) return null;

  // 1. Attempt Supabase lookup if configured
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("user_skill_gaps" as any)
        .select("*")
        .eq("user_id", userId)
        .eq("pathway_id", pathwayId)
        .maybeSingle();

      if (!error && data) {
        return {
          analysis_id: data.id || `gap-${userId}-${pathwayId}`,
          user_id: data.user_id,
          pathway_id: data.pathway_id,
          pathway_title: data.pathway_title,
          pathway_title_te: data.pathway_title,
          pathway_sector: "",
          pathway_sector_te: "",
          timestamp: data.updated_at || new Date().toISOString(),
          summary: data.summary,
          items: data.items,
          demonstrated_skills: (data.items || []).filter(
            (i: SkillGapItem) => i.status === "demonstrated"
          ),
          partially_demonstrated_skills: (data.items || []).filter(
            (i: SkillGapItem) => i.status === "partially_demonstrated"
          ),
          needs_confirmation_skills: (data.items || []).filter(
            (i: SkillGapItem) => i.status === "needs_confirmation"
          ),
          missing_required_skills: (data.items || []).filter(
            (i: SkillGapItem) =>
              i.requirement_type === "mandatory" && i.status === "not_demonstrated"
          ),
          optional_skills: (data.items || []).filter(
            (i: SkillGapItem) => i.requirement_type === "optional"
          ),
          recommended_priorities: (data.items || []).filter(
            (i: SkillGapItem) => i.status !== "demonstrated"
          ),
        };
      }
    } catch {
      // Fallback to local storage
    }
  }

  // 2. Fallback to localStorage
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(
        `${LOCAL_STORAGE_PREFIX}${userId}_${pathwayId}`
      );
      if (raw) {
        return JSON.parse(raw) as SkillGapAnalysisResult;
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Returns clean SQL migration definition for user_skill_gaps in Supabase with RLS enabled.
 */
export function getUserSkillGapsMigrationSql(): string {
  return `
-- ===========================================================================
-- Module 8: user_skill_gaps Table Migration with Row Level Security (RLS)
-- ===========================================================================

CREATE TABLE IF NOT EXISTS public.user_skill_gaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pathway_id TEXT NOT NULL,
  pathway_title TEXT NOT NULL,
  readiness_percentage NUMERIC NOT NULL DEFAULT 0,
  readiness_level TEXT NOT NULL,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, pathway_id)
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.user_skill_gaps ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies: Authenticated users manage only their own skill gaps
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_skill_gaps' AND policyname = 'user_skill_gaps_select_own'
  ) THEN
    CREATE POLICY user_skill_gaps_select_own ON public.user_skill_gaps
      FOR SELECT USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_skill_gaps' AND policyname = 'user_skill_gaps_insert_own'
  ) THEN
    CREATE POLICY user_skill_gaps_insert_own ON public.user_skill_gaps
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_skill_gaps' AND policyname = 'user_skill_gaps_update_own'
  ) THEN
    CREATE POLICY user_skill_gaps_update_own ON public.user_skill_gaps
      FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_skill_gaps' AND policyname = 'user_skill_gaps_delete_own'
  ) THEN
    CREATE POLICY user_skill_gaps_delete_own ON public.user_skill_gaps
      FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;
`;
=======
export type SkillGap = {
  pathway: string;
  matched_skills: string[];
  missing_skills: string[];
  coverage_percentage: number;
};

const API_URL = (import.meta.env as Record<string, string>)['VITE_API_URL'] || 'http://127.0.0.1:8000';

export async function getSkillGaps(userId: string): Promise<SkillGap[]> {
  try {
    const res = await fetch(`${API_URL}/api/skill-gaps/${userId}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.skill_gaps || [];
  } catch {
    return [];
  }
>>>>>>> Stashed changes
}
