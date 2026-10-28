<<<<<<< Updated upstream
/**
 * LIFEPath AI — Personalized Livelihood and Career Recommendations Service (Module 9)
 *
 * Implements a transparent, explainable multi-dimensional recommendation engine
 * evaluating candidate livelihood pathways against the user's assessment profile,
 * normalized Module 7 skills, and Module 8 skill-gap readiness.
 *
 * Scoring factors:
 * 1. Skill match (0 - 30 pts)
 * 2. Interest match (0 - 20 pts)
 * 3. Experience & traditional occupation match (0 - 15 pts)
 * 4. Livelihood preference (0 - 15 pts)
 * 5. Education & entry eligibility (0 - 10 pts)
 * 6. Skill-gap feasibility (0 - 10 pts)
 * 7. Location & work preference (0 - 5 pts)
 */

import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import type { Language } from "@/translations";
import type { LivelihoodPathway } from "@/types/skillGaps";
import type { MappedSkillRecord } from "@/types/skills";
import type { StructuredAssessmentProfile } from "./adaptiveAssessmentService";
import type { StudentProfile } from "./profileService";
import { getLivelihoodPathways } from "./pathwayService";
import type {
  MatchReason,
  MatchScoreBreakdown,
  PathwayRecommendation,
  RecommendationEngineParams,
  RecommendationResult,
  SuitabilityLevel,
  UserRecommendationPreferences,
} from "@/types/recommendations";

const STORAGE_PREFS_PREFIX = "lifepath-rec-prefs-";
const STORAGE_CACHE_PREFIX = "lifepath-rec-cache-";

// Numerical scale for entry education levels
const EDUCATION_LEVEL_ORDER: Record<string, number> = {
  no_formal: 0,
  primary: 1,
  "5th_pass": 1,
  "8th_pass": 2,
  "10th_pass": 3,
  "10th": 3,
  ssc: 3,
  "12th_pass": 4,
  "12th": 4,
  intermediate: 4,
  iti: 3.5,
  diploma_degree: 5,
  graduate: 5,
  degree: 5,
};

function parseUserEducationLevel(rawText: string): number {
  const norm = rawText.toLowerCase();
  if (/\b(b\.?com|b\.?sc|b\.?a|b\.?tech|degree|graduate|postgraduate|m\.?a|m\.?sc)\b/i.test(norm)) return 5;
  if (/\b(diploma|polytechnic)\b/i.test(norm)) return 4.5;
  if (/\b(iti|vocational)\b/i.test(norm)) return 3.5;
  if (/\b(12th|intermediate|plus two|inter)\b/i.test(norm)) return 4;
  if (/\b(10th|ssc|matric|tenth|10)\b/i.test(norm)) return 3;
  if (/\b(8th|eighth|7th|middle school)\b/i.test(norm)) return 2;
  if (/\b(5th|primary|elementary)\b/i.test(norm)) return 1;
  if (/\b(no formal|uneducated|illiterate|none)\b/i.test(norm)) return 0;
  // Default to primary if user went to school
  return 2;
}

/**
 * Evaluates a single livelihood pathway against the user's multi-dimensional profile.
 */
export function evaluatePathwayMatch(params: {
  pathway: LivelihoodPathway;
  userSkills: MappedSkillRecord[];
  profile?: StructuredAssessmentProfile | null;
  studentProfile?: StudentProfile | null;
  language: Language;
}): PathwayRecommendation {
  const { pathway, userSkills, profile, studentProfile, language } = params;

  const isTe = language === "te";
  const userSkillMap = new Map<string, MappedSkillRecord>();
  userSkills.forEach((s) => {
    if (s.confirmation_status !== "rejected") {
      userSkillMap.set(s.skill_id, s);
    }
  });

  // 1. Skill Match Evaluation
  const mandatoryReqs = pathway.skills.filter((s) => s.requirement_type === "mandatory");
  const optionalReqs = pathway.skills.filter((s) => s.requirement_type === "optional");

  const demonstratedSkills: PathwayRecommendation["demonstrated_skills"] = [];
  const uncertainSkills: PathwayRecommendation["uncertain_skills"] = [];
  const missingSkills: PathwayRecommendation["skill_gaps"] = [];
  const transferableSkills: PathwayRecommendation["transferable_skills"] = [];

  let mandatoryConfirmedPoints = 0;
  let mandatoryPendingPoints = 0;
  const mandatoryWeight = mandatoryReqs.length > 0 ? 25 / mandatoryReqs.length : 25;

  for (const req of mandatoryReqs) {
    const matched = userSkillMap.get(req.skill_id);
    if (matched) {
      if (matched.confirmation_status === "confirmed") {
        mandatoryConfirmedPoints += mandatoryWeight;
        demonstratedSkills.push({
          skill_id: req.skill_id,
          name: req.name,
          name_te: req.name_te || req.name,
          is_confirmed: true,
        });
      } else {
        // Inferred skill pending confirmation gets partial credit
        mandatoryPendingPoints += mandatoryWeight * 0.5;
        uncertainSkills.push({
          skill_id: req.skill_id,
          name: req.name,
          name_te: req.name_te || req.name,
          confirmation_needed: true,
        });
      }
    } else {
      missingSkills.push({
        skill_id: req.skill_id,
        name: req.name,
        name_te: req.name_te || req.name,
        requirement_type: "mandatory",
      });
    }
  }

  // Optional skills bonus (up to 5 points)
  let optionalPoints = 0;
  for (const req of optionalReqs) {
    const matched = userSkillMap.get(req.skill_id);
    if (matched) {
      optionalPoints += 2.5;
      demonstratedSkills.push({
        skill_id: req.skill_id,
        name: req.name,
        name_te: req.name_te || req.name,
        is_confirmed: matched.confirmation_status === "confirmed",
      });
    } else {
      missingSkills.push({
        skill_id: req.skill_id,
        name: req.name,
        name_te: req.name_te || req.name,
        requirement_type: "optional",
      });
    }
  }
  optionalPoints = Math.min(optionalPoints, 5);

  const rawSkillScore = Math.min(Math.round(mandatoryConfirmedPoints + mandatoryPendingPoints + optionalPoints), 30);

  // Transferable skills detection (skills from same category or communication/digital)
  userSkills.forEach((us) => {
    if (!pathway.skills.some((ps) => ps.skill_id === us.skill_id)) {
      if (
        (us.category === "communication_service" && pathway.sector.includes("Business")) ||
        (us.category === "technical_digital" && pathway.sector.includes("Administrative")) ||
        (us.category === "trade_practical" && pathway.sector.includes("Trade")) ||
        (us.category === "creative_craft" && pathway.sector.includes("Creative"))
      ) {
        transferableSkills.push({
          skill_id: us.skill_id,
          name: us.canonical_name,
          name_te: us.canonical_name_te || us.canonical_name,
          source: us.evidence,
        });
      }
    }
  });

  // 2. Interest Alignment Evaluation (0 - 20 pts)
  let interestScore = 10; // default neutral if unstated
  const userInterests = [
    ...(profile?.interests?.preferredActivities || []),
    ...(profile?.interests?.industries || []),
    studentProfile?.areas_of_interest || "",
  ]
    .join(" ")
    .toLowerCase();

  const sectorLower = pathway.sector.toLowerCase();
  const descLower = pathway.description.toLowerCase();
  const titleLower = pathway.title.toLowerCase();

  if (userInterests.trim().length > 2) {
    let matches = 0;
    if (
      userInterests.includes(sectorLower) ||
      userInterests.includes("all") ||
      userInterests.includes("any")
    ) {
      matches += 2;
    }

    if (
      (sectorLower.includes("agri") && /agri|farm|crop|పంట|వ్యవసాయం/i.test(userInterests)) ||
      (sectorLower.includes("trade") && /electr|mechanic|repair|మోటార్|రిపేర్/i.test(userInterests)) ||
      (sectorLower.includes("craft") && /tailor|stitch|sew|కుట్టు|నేత/i.test(userInterests)) ||
      (sectorLower.includes("business") && /shop|kirana|retail|వ్యాపారం|షాపు/i.test(userInterests)) ||
      (sectorLower.includes("admin") && /comput|office|data|కంప్యూటర్|ఆఫీస్/i.test(userInterests)) ||
      (sectorLower.includes("health") && /health|care|patient|ఆరోగ్య|రోగుల/i.test(userInterests))
    ) {
      matches += 3;
    }

    if (matches >= 3) {
      interestScore = 20;
    } else if (matches > 0) {
      interestScore = 15;
    } else {
      interestScore = 6;
    }
  }

  // 3. Experience & Traditional Occupation Match (0 - 15 pts)
  let experienceScore = 5; // default baseline for entry-level seekers
  const expText = [
    profile?.workExperience?.rawText || "",
    ...(profile?.workExperience?.roles || []),
    ...(profile?.workExperience?.tasks || []),
    studentProfile?.work_experience || "",
  ]
    .join(" ")
    .toLowerCase();

  const tradText = [
    profile?.traditionalOccupation?.rawText || "",
    profile?.traditionalOccupation?.occupationName || "",
    ...(profile?.traditionalOccupation?.practicalKnowledge || []),
    studentProfile?.traditional_occupation || "",
  ]
    .join(" ")
    .toLowerCase();

  const fullExp = `${expText} ${tradText}`;

  if (
    (sectorLower.includes("agri") && /farm|paddy|crop|irrigation|వ్యవసాయం|చేను/i.test(fullExp)) ||
    (sectorLower.includes("craft") && /tailor|stitch|cloth|loom|weave|కుట్టు|మగ్గం/i.test(fullExp)) ||
    (sectorLower.includes("trade") && /electr|wire|motor|pump|bike|repair|కరెంట్|రిపేర్/i.test(fullExp)) ||
    (sectorLower.includes("business") && /kirana|shop|store|sales|షాపు|దుకాణం/i.test(fullExp)) ||
    (sectorLower.includes("admin") && /data entry|typing|office|computer|కంప్యూటర్|టైపింగ్/i.test(fullExp)) ||
    (sectorLower.includes("health") && /patient|clinic|nurse|care|హాస్పిటల్|కేర్/i.test(fullExp))
  ) {
    experienceScore = 15;
  } else if (expText.length > 5) {
    experienceScore = 10;
  }

  // 4. Livelihood & Employment Preference Match (0 - 15 pts)
  let livelihoodScore = 10; // neutral if unstated
  const userPref = (
    profile?.careerGoals?.pathway ||
    studentProfile?.employment_preference ||
    ""
  ).toLowerCase();

  const pathwayWorkType = pathway.work_type || "both";

  if (userPref) {
    if (userPref.includes("self") || userPref.includes("business") || userPref.includes("entrepreneur")) {
      if (pathwayWorkType === "self_employment" || pathwayWorkType === "both") {
        livelihoodScore = 15;
      } else {
        livelihoodScore = 6;
      }
    } else if (userPref.includes("wage") || userPref.includes("job") || userPref.includes("employ")) {
      if (pathwayWorkType === "wage" || pathwayWorkType === "both") {
        livelihoodScore = 15;
      } else {
        livelihoodScore = 6;
      }
    } else {
      livelihoodScore = 12;
    }
  }

  // 5. Education & Entry Eligibility (0 - 10 pts)
  let educationScore = 10;
  let eligibilityNoteNeeded = false;
  const userEduRaw = profile?.education?.level || studentProfile?.highest_education || "";
  const userEduVal = parseUserEducationLevel(userEduRaw);
  const pathwayReqVal = EDUCATION_LEVEL_ORDER[pathway.entry_education_level || "no_formal"] ?? 0;

  if (pathway.entry_education_level === "no_formal" || pathwayReqVal === 0) {
    // Crucial rule: Limited formal education is never excluded from practical trades
    educationScore = 10;
  } else if (userEduVal >= pathwayReqVal) {
    educationScore = 10;
  } else {
    // Unmet entry requirement: score lower and require eligibility verification
    educationScore = 4;
    eligibilityNoteNeeded = true;
  }

  // 6. Skill-Gap Feasibility (0 - 10 pts)
  let gapFeasibility = 10;
  const mandatoryGapsCount = missingSkills.filter((s) => s.requirement_type === "mandatory").length;
  if (mandatoryGapsCount === 0) {
    gapFeasibility = 10;
  } else if (mandatoryGapsCount === 1) {
    gapFeasibility = 8;
  } else if (mandatoryGapsCount === 2) {
    gapFeasibility = 6;
  } else {
    gapFeasibility = 3;
  }

  // 7. Location & Work Preference (0 - 5 pts)
  let locationScore = 4;
  const locPref = (
    profile?.locationPreferences?.preferredRegion ||
    profile?.locationPreferences?.workEnvironment ||
    ""
  ).toLowerCase();

  if (locPref.includes("village") || locPref.includes("home") || locPref.includes("local")) {
    if (
      sectorLower.includes("agri") ||
      sectorLower.includes("craft") ||
      sectorLower.includes("business") ||
      pathway.pathway_id.includes("trd")
    ) {
      locationScore = 5;
    } else {
      locationScore = 3;
    }
  }

  // Composite Total Score (0 - 100)
  const totalScore = Math.min(
    Math.round(
      rawSkillScore +
      interestScore +
      experienceScore +
      livelihoodScore +
      educationScore +
      gapFeasibility +
      locationScore
    ),
    100
  );

  const scoreBreakdown: MatchScoreBreakdown = {
    skillMatch: rawSkillScore,
    interestMatch: interestScore,
    experienceMatch: experienceScore,
    livelihoodMatch: livelihoodScore,
    educationMatch: educationScore,
    gapFeasibility,
    locationMatch: locationScore,
    totalScore,
  };

  // Determine Suitability Classification
  let suitability: SuitabilityLevel = "consider_after_training";
  let suitabilityLabel = "Consider After Training";
  let suitabilityLabelTe = "శిక్షణ తర్వాత పరిశీలించండి";

  if (eligibilityNoteNeeded) {
    suitability = "needs_verification";
    suitabilityLabel = "Needs Verification";
    suitabilityLabelTe = "ధృవీకరణ అవసరం";
  } else if (totalScore >= 65 && mandatoryGapsCount <= 1) {
    suitability = "explore_now";
    suitabilityLabel = "Explore Now";
    suitabilityLabelTe = "ఇప్పుడే అన్వేషించండి";
  } else if (mandatoryGapsCount > 1 || rawSkillScore < 15) {
    suitability = "consider_after_training";
    suitabilityLabel = "Consider After Training";
    suitabilityLabelTe = "శిక్షణ తర్వాత పరిశీలించండి";
  } else {
    suitability = "explore_now";
    suitabilityLabel = "Explore Now";
    suitabilityLabelTe = "ఇప్పుడే అన్వేషించండి";
  }

  // Generate Match Reasons (Explainable Rationale)
  const matchReasons: MatchReason[] = [];

  if (demonstratedSkills.length > 0) {
    matchReasons.push({
      type: "skills",
      title: "Strong Skill Foundation",
      title_te: "నైపుణ్యాల సరిపోలిక",
      description: `You already demonstrate ${demonstratedSkills.length} relevant competencies required for this pathway.`,
      description_te: `ఈ మార్గానికి అవసరమైన ${demonstratedSkills.length} కీలక నైపుణ్యాలను మీరు ఇప్పటికే కలిగి ఉన్నారు.`,
    });
  }

  if (interestScore >= 15) {
    matchReasons.push({
      type: "interests",
      title: "Interest & Preference Alignment",
      title_te: "ఆసక్తులతో అనుకూలత",
      description: `Aligns with your stated interest in ${pathway.sector} and hands-on activities.`,
      description_te: `${pathway.sector_te} రంగంలో మీ ఆసక్తి మరియు ప్రాధాన్యతలకు సరిపోలుతుంది.`,
    });
  }

  if (experienceScore >= 12) {
    matchReasons.push({
      type: "experience",
      title: "Past Experience & Background",
      title_te: "గత అనుభవం & నేపథ్యం",
      description: "Directly complements your practical work or traditional family background.",
      description_te: "మీ గత పని అనుభవం లేదా కుటుంబ వృత్తి నైపుణ్యాలకు నేరుగా సరిపోలుతుంది.",
    });
  }

  if (transferableSkills.length > 0) {
    matchReasons.push({
      type: "transferable",
      title: "Valuable Transferable Skills",
      title_te: "బదిలీ చేయగల నైపుణ్యాలు",
      description: `Your competencies in ${transferableSkills[0]?.name} provide a solid springboard for this work.`,
      description_te: `మీ వద్ద ఉన్న ${transferableSkills[0]?.name_te || transferableSkills[0]?.name} నైపుణ్యం ఈ రంగానికి ఎంతగానో ఉపయోగపడుతుంది.`,
    });
  }

  // Suggested Next Step
  let suggestedNextStep = "Review the required skills and target specific competencies for skill-gap practice.";
  let suggestedNextStepTe = "అవసరమైన నైపుణ్యాలను పరిశీలించి, నైపుణ్య లోపాలను భర్తీ చేయడానికి సాధన ప్రారంభించండి.";

  if (suitability === "explore_now") {
    suggestedNextStep = "Explore local self-employment or entry-level opportunities in this pathway.";
    suggestedNextStepTe = "ఈ రంగంలో స్వయం ఉపాధి లేదా ప్రారంభ స్థాయి అవకాశాలను నేరుగా పరిశీలించండి.";
  } else if (suitability === "needs_verification") {
    suggestedNextStep = `Verify educational eligibility requirements (${pathway.entry_education_level?.replace("_", " ").toUpperCase() || "documented"}) before admission.`;
    suggestedNextStepTe = `ప్రవేశానికి ముందు విద్యా అర్హత ప్రమాణాలను (${pathway.entry_education_level || "ధృవీకరణ"}) పరిశీలించుకోండి.`;
  } else if (suitability === "consider_after_training") {
    suggestedNextStep = `Join a short-term practical training program focusing on: ${missingSkills.slice(0, 2).map((s) => s.name).join(", ")}.`;
    suggestedNextStepTe = `${missingSkills.slice(0, 2).map((s) => s.name_te || s.name).join(", ")} అంశాలపై స్వల్పకాలిక శిక్షణను ఎంచుకోండి.`;
  }

  return {
    pathway_id: pathway.pathway_id,
    pathway,
    suitability,
    suitability_label: suitabilityLabel,
    suitability_label_te: suitabilityLabelTe,
    score: scoreBreakdown,
    match_reasons: matchReasons,
    demonstrated_skills: demonstratedSkills,
    transferable_skills: transferableSkills,
    skill_gaps: missingSkills,
    uncertain_skills: uncertainSkills,
    suggested_next_step: suggestedNextStep,
    suggested_next_step_te: suggestedNextStepTe,
  };
}

/**
 * Runs the full recommendation engine across the candidate pathway catalog.
 * Returns 3 to 5 ranked, personalized recommendations.
 */
export function generateLivelihoodRecommendations(
  params: RecommendationEngineParams
): RecommendationResult {
  const { userId, userSkills, profile, studentProfile, preferences, language } = params;

  const pathways = getLivelihoodPathways();
  const rejectedSet = new Set(preferences?.rejected_pathway_ids || []);
  const shortlistedSet = new Set(preferences?.shortlisted_pathway_ids || []);

  // Check evidence availability
  const hasSkills = userSkills.length > 0;
  const hasProfileAnswers = Boolean(
    profile?.education?.level ||
    profile?.workExperience?.rawText ||
    profile?.traditionalOccupation?.rawText ||
    profile?.interests?.rawText ||
    studentProfile?.existing_skills ||
    studentProfile?.areas_of_interest
  );

  if (!hasSkills && !hasProfileAnswers) {
    return {
      userId,
      recommendations: [],
      totalEvaluated: pathways.length,
      shortlistedCount: 0,
      rejectedCount: 0,
      isSufficientEvidence: false,
      explanationNote:
        "We could not find enough information in your assessment to generate confident livelihood recommendations. Please complete the assessment to receive personalized guidance.",
      explanationNote_te:
        "ఖచ్చితమైన జీవనోపాధి సిఫార్సులను రూపొందించడానికి మీ అసెస్‌మెంట్‌లో తగినంత సమాచారం లేదు. వ్యక్తిగతీకరించిన మార్గదర్శకత్వం పొందడానికి దయచేసి అసెస్‌మెంట్‌ను పూర్తి చేయండి.",
      generatedAt: new Date().toISOString(),
    };
  }

  // Evaluate all candidate pathways
  const evaluated = pathways.map((pathway) => {
    const rec = evaluatePathwayMatch({
      pathway,
      userSkills,
      profile,
      studentProfile,
      language,
    });
    rec.is_shortlisted = shortlistedSet.has(pathway.pathway_id);
    rec.is_rejected = rejectedSet.has(pathway.pathway_id);
    return rec;
  });

  // Filter out rejected pathways from top ranking (or rank them last)
  const activeCandidates = evaluated.filter((r) => !r.is_rejected);

  // Sort by score descending, prioritizing shortlisted items
  activeCandidates.sort((a, b) => {
    if (a.is_shortlisted && !b.is_shortlisted) return -1;
    if (!a.is_shortlisted && b.is_shortlisted) return 1;
    return b.score.totalScore - a.score.totalScore;
  });

  // Filter out completely irrelevant pathways (score < 25)
  const meaningfulCandidates = activeCandidates.filter((r) => r.score.totalScore >= 25);

  if (meaningfulCandidates.length === 0) {
    return {
      userId,
      recommendations: [],
      totalEvaluated: pathways.length,
      shortlistedCount: shortlistedSet.size,
      rejectedCount: rejectedSet.size,
      isSufficientEvidence: true,
      explanationNote:
        "No matching pathways found for your current profile. We suggest exploring additional foundational skill-development programs.",
      explanationNote_te:
        "మీ ప్రస్తుత ప్రొఫైల్‌కు సరిపోలే మార్గాలు ఏవీ కనుగొనబడలేదు. అదనపు ప్రాథమిక నైపుణ్య అభివృద్ధి కార్యక్రమాలను పరిశీలించాల్సిందిగా సూచిస్తున్నాము.",
      generatedAt: new Date().toISOString(),
    };
  }

  // Select top 3 to 5 recommendations
  const topRecommendations = meaningfulCandidates.slice(0, 5);

  return {
    userId,
    recommendations: topRecommendations,
    totalEvaluated: pathways.length,
    shortlistedCount: shortlistedSet.size,
    rejectedCount: rejectedSet.size,
    isSufficientEvidence: true,
    generatedAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Persistence & Local Storage Fallback
// ---------------------------------------------------------------------------

export async function loadUserRecommendationPreferences(
  userId: string
): Promise<UserRecommendationPreferences> {
  const fallback: UserRecommendationPreferences = {
    user_id: userId,
    shortlisted_pathway_ids: [],
    rejected_pathway_ids: [],
    updated_at: new Date().toISOString(),
  };

  if (!userId) return fallback;

  // 1. Try Supabase if configured
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("user_recommendations" as any)
        .select("shortlisted_pathways, rejected_pathways, updated_at")
        .eq("user_id", userId)
        .maybeSingle();

      if (!error && data) {
        return {
          user_id: userId,
          shortlisted_pathway_ids: (data as any).shortlisted_pathways || [],
          rejected_pathway_ids: (data as any).rejected_pathways || [],
          updated_at: (data as any).updated_at || new Date().toISOString(),
        };
      }
    } catch {
      // Graceful fallback to local storage
    }
  }

  // 2. Local storage fallback
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(`${STORAGE_PREFS_PREFIX}${userId}`);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // ignore
    }
  }

  return fallback;
}

export async function saveUserRecommendationPreferences(
  userId: string,
  prefs: UserRecommendationPreferences
): Promise<{ ok: boolean; source: "supabase" | "local_fallback" }> {
  if (!userId) return { ok: false, source: "local_fallback" };

  // Always sync to local storage for instant availability
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(`${STORAGE_PREFS_PREFIX}${userId}`, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }

  if (isSupabaseConfigured()) {
    try {
      const payload = {
        user_id: userId,
        shortlisted_pathways: prefs.shortlisted_pathway_ids,
        rejected_pathways: prefs.rejected_pathway_ids,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("user_recommendations" as any)
        .upsert(payload, { onConflict: "user_id" });

      if (!error) {
        return { ok: true, source: "supabase" };
      }
    } catch {
      // ignore
    }
  }

  return { ok: true, source: "local_fallback" };
}

/**
 * Returns idempotent PostgreSQL migration SQL for public.user_recommendations
 */
export function getUserRecommendationsMigrationSql(): string {
  return `
-- ===========================================================================
-- LIFEPath AI — Module 9: User Recommendations Table & RLS Policies
-- ===========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.user_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    shortlisted_pathways JSONB DEFAULT '[]'::jsonb NOT NULL,
    rejected_pathways JSONB DEFAULT '[]'::jsonb NOT NULL,
    cached_recommendations JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id)
);

-- Enable Row Level Security
ALTER TABLE public.user_recommendations ENABLE ROW LEVEL SECURITY;

-- Idempotent RLS Policies restricted to authenticated owner
DROP POLICY IF EXISTS "Users can read own recommendations" ON public.user_recommendations;
DROP POLICY IF EXISTS "Users can insert own recommendations" ON public.user_recommendations;
DROP POLICY IF EXISTS "Users can update own recommendations" ON public.user_recommendations;

CREATE POLICY "Users can read own recommendations"
    ON public.user_recommendations
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own recommendations"
    ON public.user_recommendations
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own recommendations"
    ON public.user_recommendations
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_user_recommendations_user_id 
    ON public.user_recommendations(user_id);
`.trim();
=======
export type Recommendation = {
  pathway: string;
  why_it_matches: string;
  matched_skills: string[];
  missing_skills: string[];
  training: string[];
  nsqf_alignment: Record<string, any>;
};

const API_URL = (import.meta.env as Record<string, string>)['VITE_API_URL'] || 'http://127.0.0.1:8000';

export async function getRecommendations(userId: string): Promise<Recommendation[]> {
  try {
    const res = await fetch(`${API_URL}/api/recommendations/${userId}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.recommendations || [];
  } catch {
    return [];
  }
>>>>>>> Stashed changes
}
