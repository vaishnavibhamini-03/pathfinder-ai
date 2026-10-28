<<<<<<< Updated upstream
/**
 * LIFEPath AI — Personalized Learning Path Service (Module 11)
 *
 * Implements an adaptive, pedagogically sequenced learning path generator
 * tailored to the user's identified skill gaps, demonstrated competencies,
 * and target livelihood pathway.
 *
 * Sequence:
 * 1. Foundational Knowledge (Core principles & workplace safety)
 * 2. Individual Skills & Competency Development (Targeting specific gaps)
 * 3. Guided Practice & Mentored Exercises (Low-risk simulation)
 * 4. Practical Application (Real-world capstone deliverables)
 * 5. Readiness & Self-Assessment (Pre-certification review against NSQF)
 *
 * Persistence:
 * - Supabase database table `user_learning_paths` with Row Level Security.
 * - Resilient local storage fallback (`lifepath-learning-progress-${userId}-${pathwayId}`).
 */

import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { trackAnalyticsEvent } from "./adminService";
import type { Language } from "@/translations";
import type { LivelihoodPathway } from "@/types/skillGaps";
import type { MappedSkillRecord } from "@/types/skills";
import type { SkillGapAnalysisResult } from "@/types/skillGaps";
import type { StructuredAssessmentProfile } from "./adaptiveAssessmentService";
import type {
  LearningPathStage,
  LearningPathSummary,
  LearningResource,
  LearningStep,
  LearningStepStatus,
  PersonalizedLearningPath,
  UserLearningPathProgressRecord,
} from "@/types/learningPath";

const LOCAL_STORAGE_PREFIX = "lifepath-learning-progress-";

// ---------------------------------------------------------------------------
// Verified External Reference Repositories (Real Government & Sector Portals)
// ---------------------------------------------------------------------------
const VERIFIED_RESOURCES: Record<string, LearningResource> = {
  swayam_general: {
    title: "SWAYAM National Education Portal",
    title_te: "స్వయం (SWAYAM) జాతీయ విద్యా పోర్టల్",
    url: "https://swayam.gov.in/",
    provider: "Ministry of Education, Govt. of India",
    provider_te: "విద్యా మంత్రిత్వ శాఖ, భారత ప్రభుత్వం",
    type: "portal",
    is_verified: true,
  },
  skill_india_digital: {
    title: "Skill India Digital Hub",
    title_te: "స్కిల్ ఇండియా డిజిటల్ హబ్",
    url: "https://www.skillindiadigital.gov.in/",
    provider: "NSDC / MSDE",
    provider_te: "జాతీయ నైపుణ్యాభివృద్ధి సంస్థ (NSDC)",
    type: "portal",
    is_verified: true,
  },
  vikaspedia_agri: {
    title: "Vikaspedia Agriculture Knowledge Portal",
    title_te: "వికాస్‌పీడియా వ్యవసాయ విజ్ఞాన పోర్టల్",
    url: "https://vikaspedia.in/agriculture",
    provider: "C-DAC / Govt. of India",
    provider_te: "సి-డాక్ (C-DAC) / భారత ప్రభుత్వం",
    type: "guide",
    is_verified: true,
  },
  nqr_registry: {
    title: "National Qualifications Register (NQR)",
    title_te: "జాతీయ అర్హతల రిజిస్టర్ (NQR)",
    url: "https://www.nqr.gov.in/",
    provider: "NCVET",
    provider_te: "ఎన్‌సీవీఈటీ (NCVET)",
    type: "reference",
    is_verified: true,
  },
  asci_standards: {
    title: "Agriculture Skill Council of India Standards",
    title_te: "అగ్రికల్చర్ స్కిల్ కౌన్సిల్ ఆఫ్ ఇండియా ప్రమాణాలు",
    url: "https://asci-india.com/standards-qp-nos.php",
    provider: "ASCI",
    provider_te: "వ్యవసాయ నైపుణ్య మండలి (ASCI)",
    type: "reference",
    is_verified: true,
  },
};

// ---------------------------------------------------------------------------
// Supabase Migration SQL Definition
// ---------------------------------------------------------------------------
export function getUserLearningPathsMigrationSql(): string {
  return `
-- ===========================================================================
-- Module 11: user_learning_paths Table Migration with Row Level Security (RLS)
-- ===========================================================================

CREATE TABLE IF NOT EXISTS public.user_learning_paths (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pathway_id TEXT NOT NULL,
  step_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('not_started', 'in_progress', 'completed')),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, pathway_id, step_id)
);

-- Enable Row Level Security (never disabled)
ALTER TABLE public.user_learning_paths ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view only their own learning path records
CREATE POLICY "Allow users to read their own learning path" ON public.user_learning_paths
  FOR SELECT USING (auth.uid() = user_id);

-- Allow authenticated users to insert/update their own learning path records
CREATE POLICY "Allow users to upsert their own learning path" ON public.user_learning_paths
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
`;
}

// ---------------------------------------------------------------------------
// Universal Storage Helper Functions (Browser localStorage + Node test store)
// ---------------------------------------------------------------------------
const inMemoryFallbackStore = new Map<string, string>();

function getLocalProgress(
  userId: string,
  pathwayId: string
): Record<string, { status: LearningStepStatus; completed_at?: string }> {
  const key = `${LOCAL_STORAGE_PREFIX}${userId}-${pathwayId}`;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    }
    if (typeof globalThis !== "undefined" && (globalThis as any).localStorage) {
      const raw = (globalThis as any).localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    }
  } catch {}
  const inMem = inMemoryFallbackStore.get(key);
  return inMem ? JSON.parse(inMem) : {};
}

function setLocalProgress(
  userId: string,
  pathwayId: string,
  progress: Record<string, { status: LearningStepStatus; completed_at?: string }>
): boolean {
  const key = `${LOCAL_STORAGE_PREFIX}${userId}-${pathwayId}`;
  const serialized = JSON.stringify(progress);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, serialized);
    }
    if (typeof globalThis !== "undefined" && (globalThis as any).localStorage) {
      (globalThis as any).localStorage.setItem(key, serialized);
    }
  } catch {}
  inMemoryFallbackStore.set(key, serialized);
  return true;
}

// ---------------------------------------------------------------------------
// Pedagogical Step Generator Helper Functions
// ---------------------------------------------------------------------------

function buildFoundationalSteps(params: {
  pathway: LivelihoodPathway;
  hasDomainExperience: boolean;
  language: Language;
}): LearningStep[] {
  const { pathway, hasDomainExperience, language } = params;
  const isTe = language === "te";
  const sectorLower = pathway.sector.toLowerCase();

  const steps: LearningStep[] = [];

  if (sectorLower.includes("agri")) {
    steps.push({
      step_id: `${pathway.pathway_id}-step-1-foundation`,
      sequence_order: 1,
      stage: "foundational",
      title: "Sustainable Agriculture & Safety Fundamentals",
      title_te: "స్థిరమైన వ్యవసాయం & క్షేత్ర భద్రతా సూత్రాలు",
      learning_objective: "Understand core principles of soil ecology, seasonal crop selection, and farm worker safety.",
      learning_objective_te: "నేల సారం, రుతువుల వారీగా పంటల ఎంపిక మరియు పొలంలో వ్యక్తిగత భద్రతా సూత్రాలను అర్థం చేసుకోవడం.",
      skill_name: "Farm Safety & Soil Health",
      skill_name_te: "వ్యవసాయ భద్రత & నేల ఆరోగ్యం",
      explanation:
        "Farming requires understanding soil moisture, organic compost balancing, and avoiding chemical exposure while operating field equipment.",
      explanation_te:
        "వ్యవసాయంలో నేల తేమ, సేంద్రీయ ఎరువుల సరైన వినియోగం మరియు పరికరాలు వాడేటప్పుడు రసాయన ప్రమాదాల నివారణ చాలా ముఖ్యం.",
      practice_task:
        "Inspect a 100-sq-yard farm bed or garden plot. Note soil texture, drainage patterns, and list protective gear needed before fieldwork.",
      practice_task_te:
        "మీ పొలంలో లేదా తోటలో కొంత స్థలాన్ని పరిశీలించండి. నేల స్వభావం, నీటి నిల్వను గమనించి, అవసరమైన రక్షణ దుస్తులు మరియు సాధనాలను గుర్తించండి.",
      why_included: hasDomainExperience
        ? "Consolidates and reviews standard health, safety, and modern organic practices tailored to this pathway."
        : "Establishes baseline agricultural awareness and worker safety before undertaking machinery or crop handling.",
      why_included_te: hasDomainExperience
        ? "మీకున్న గత అనుభవానికి తోడుగా ఆధునిక భద్రతా ప్రమాణాలు మరియు సేంద్రీయ పద్ధతులను క్రమబద్ధీకరించడానికి."
        : "పంటల పెంపకం మరియు పరికరాల నిర్వహణకు ముందు ప్రాథమిక భద్రతా అవగాహన కల్పించడానికి.",
      estimated_duration: "3 hours (estimate)",
      estimated_duration_te: "3 గంటలు (అంచనా)",
      estimated_hours: 3,
      status: "not_started",
      resource: VERIFIED_RESOURCES.vikaspedia_agri,
      is_revision: hasDomainExperience,
    });
  } else if (sectorLower.includes("trade") || sectorLower.includes("electr") || sectorLower.includes("construct")) {
    steps.push({
      step_id: `${pathway.pathway_id}-step-1-foundation`,
      sequence_order: 1,
      stage: "foundational",
      title: "Electrical Safety & Personal Protective Equipment (PPE)",
      title_te: "ఎలక్ట్రికల్ భద్రత & రక్షణ పరికరాల (PPE) వినియోగం",
      learning_objective: "Master lock-out/tag-out rules, grounding concepts, insulation standards, and shock prevention.",
      learning_objective_te: "విద్యుత్ సరఫరా నిలిపివేత (లాక్-అవుట్), ఎర్తింగ్ విధానాలు మరియు షాక్ నివారణ పద్ధతులను నేర్చుకోవడం.",
      skill_name: "Electrical Safety Standards",
      skill_name_te: "ఎలక్ట్రికల్ భద్రతా ప్రమాణాలు",
      explanation:
        "Electrical work carries serious hazards. Always test circuits with a certified voltage tester, wear insulated footwear, and verify earth grounding before touching conductors.",
      explanation_te:
        "విద్యుత్ పనుల్లో భద్రత అత్యంత ప్రధానం. వైర్లను తాకే ముందు టెస్టర్‌తో తనిఖీ చేయడం, రబ్బరు చెప్పులు ధరించడం మరియు సరైన ఎర్తింగ్ నిర్ధారించుకోవడం తప్పనిసరి.",
      practice_task:
        "Perform a full pre-work hazard audit on a disconnected household circuit: check tool insulation ratings (1000V rated) and inspect earth ground connectivity.",
      practice_task_te:
        "విద్యుత్ సరఫరా ఆపివేసి, మీరు వాడే టూల్స్ ఇన్సులేషన్ సరిగ్గా ఉందో లేదో తనిఖీ చేయండి. ఎర్తింగ్ వైరు కనెక్షన్లను పరిశీలించండి.",
      why_included:
        "Safety compliance is mandatory across all technical trades to prevent fatal shocks, equipment damage, or electrical fires.",
      why_included_te:
        "విద్యుత్ ప్రమాదాలు, షాక్‌లు మరియు అగ్ని ప్రమాదాల నివారణకు ఈ భద్రతా నియమాలు తప్పనిసరి.",
      estimated_duration: "4 hours (estimate)",
      estimated_duration_te: "4 గంటలు (అంచనా)",
      estimated_hours: 4,
      status: "not_started",
      resource: VERIFIED_RESOURCES.skill_india_digital,
    });
  } else if (sectorLower.includes("craft") || sectorLower.includes("apparel") || sectorLower.includes("textile")) {
    steps.push({
      step_id: `${pathway.pathway_id}-step-1-foundation`,
      sequence_order: 1,
      stage: "foundational",
      title: "Garment Workshop Safety, Ergonomics & Tool Care",
      title_te: "టైలరింగ్ వర్క్‌షాప్ భద్రత, భంగిమ & సాధనాల సంరక్షణ",
      learning_objective: "Learn sewing machine motor safety, needle handling, posture ergonomics, and scissor maintenance.",
      learning_objective_te: "కుట్టు మెషిన్ భద్రత, సూదుల మార్పిడి, సరైన కూర్చునే భంగిమ మరియు కత్తెరల సంరక్షణ తెలుసుకోవడం.",
      skill_name: "Workshop Safety & Ergonomics",
      skill_name_te: "వర్క్‌షాప్ భద్రత & శరీర భంగిమ",
      explanation:
        "Long stitching hours require proper ergonomic seating to prevent back strain, good lighting to avoid eye fatigue, and regular machine oiling to avoid motor failure.",
      explanation_te:
        "ఎక్కువ సమయం కుట్టు పని చేసేటప్పుడు వెన్నునొప్పి రాకుండా సరైన కుర్చీ, కంటి అలసట లేకుండా వెలుతురు మరియు మెషిన్ సజావుగా తిరిగేందుకు ఆయిలింగ్ ముఖ్యం.",
      practice_task:
        "Clean, oil, and set needle clearance on a demonstration sewing machine. Set up your cutting table at comfortable standing elbow height.",
      practice_task_te:
        "కుట్టు మెషిన్‌ను శుభ్రం చేసి, కదిలే భాగాలకు ఆయిల్ వేయండి. కత్తిరింపు బల్ల ఎత్తు మీకు సౌకర్యంగా ఉండేలా చూసుకోండి.",
      why_included:
        "Establishes healthy working habits and machine longevity before commencing high-volume fabric cutting and sewing.",
      why_included_te:
        "ఎక్కువ పని చేసేటప్పుడు శరీరానికి అలసట లేకుండా నాణ్యమైన పనితీరు కొనసాగించడానికి ఇది అవసరం.",
      estimated_duration: "2 hours (estimate)",
      estimated_duration_te: "2 గంటలు (అంచనా)",
      estimated_hours: 2,
      status: "not_started",
      resource: VERIFIED_RESOURCES.skill_india_digital,
    });
  } else {
    steps.push({
      step_id: `${pathway.pathway_id}-step-1-foundation`,
      sequence_order: 1,
      stage: "foundational",
      title: "Workplace Ethics, Data Hygiene & Professional Standards",
      title_te: "కార్యాలయ నైతికత, సమాచార భద్రత & వృత్తిపరమైన ప్రమాణాలు",
      learning_objective: "Understand user data confidentiality, file organization, workplace communication, and professional conduct.",
      learning_objective_te: "సమాచార గోప్యత, ఫైళ్ల క్రమబద్ధీకరణ మరియు కార్యాలయ కమ్యూనికేషన్ పద్ధతులను తెలుసుకోవడం.",
      skill_name: "Workplace Professionalism",
      skill_name_te: "వృత్తిపరమైన బాధ్యత",
      explanation:
        "Professional operations depend on clear record keeping, polite client engagement, and maintaining customer confidentiality.",
      explanation_te:
        "కార్యాలయ పనుల్లో ఖచ్చితమైన రికార్డులు ఉంచడం, కస్టమర్లతో మర్యాదగా మాట్లాడటం మరియు వివరాల గోప్యత పాటించడం చాలా అవసరం.",
      practice_task:
        "Create a clean folder structure for client files, organize backups, and draft a standard professional intake template.",
      practice_task_te:
        "కస్టమర్ వివరాల కోసం ఫైల్స్ ఫోల్డర్లను క్రమబద్ధీకరించండి మరియు బ్యాకప్ పద్ధతిని సిద్ధం చేయండి.",
      why_included:
        "Builds foundational workplace competence that supports all technical operational tasks in this domain.",
      why_included_te:
        "ఏ రంగంలోనైనా విశ్వసనీయంగా పనిచేయడానికి ఈ ప్రాథమిక కార్యాలయ నైతికత ఉపయోగపడుతుంది.",
      estimated_duration: "3 hours (estimate)",
      estimated_duration_te: "3 గంటలు (అంచనా)",
      estimated_hours: 3,
      status: "not_started",
      resource: VERIFIED_RESOURCES.swayam_general,
    });
  }

  return steps;
}

// ---------------------------------------------------------------------------
// Main Learning Path Generation Logic
// ---------------------------------------------------------------------------

export function generatePersonalizedLearningPath(params: {
  userId: string;
  pathway: LivelihoodPathway;
  userSkills: MappedSkillRecord[];
  gapAnalysis?: SkillGapAnalysisResult | null;
  assessmentProfile?: StructuredAssessmentProfile | null;
  savedProgress?: Record<string, { status: LearningStepStatus; completed_at?: string }>;
  language: Language;
}): PersonalizedLearningPath {
  const {
    userId,
    pathway,
    userSkills = [],
    gapAnalysis,
    assessmentProfile,
    savedProgress = {},
    language,
  } = params;

  const isTe = language === "te";
  const userSkillMap = new Map<string, MappedSkillRecord>();
  userSkills.forEach((s) => {
    if (s.confirmation_status !== "rejected") {
      userSkillMap.set(s.skill_id, s);
      userSkillMap.set(s.canonical_name.toLowerCase(), s);
    }
  });

  const hasDomainExperience =
    userSkills.some((s) => s.category.toLowerCase().includes(pathway.sector.toLowerCase())) ||
    Boolean(assessmentProfile?.workExperience?.hasExperience);

  // Group pathway skill requirements by gap status
  const demonstratedSkills: string[] = [];
  const unconfirmedSkills: typeof pathway.skills = [];
  const missingSkills: typeof pathway.skills = [];
  const optionalSkills: typeof pathway.skills = [];

  for (const req of pathway.skills) {
    const isOptional = req.requirement_type === "optional";
    const matched = userSkillMap.get(req.skill_id) || userSkillMap.get(req.name.toLowerCase());

    if (matched) {
      if (matched.confirmation_status === "confirmed") {
        demonstratedSkills.push(req.name);
      } else {
        unconfirmedSkills.push(req);
      }
    } else {
      if (isOptional) {
        optionalSkills.push(req);
      } else {
        missingSkills.push(req);
      }
    }
  }

  const steps: LearningStep[] = [];
  let seqOrder = 1;

  // -------------------------------------------------------------------------
  // Stage 1: Foundational Knowledge
  // -------------------------------------------------------------------------
  const foundationalSteps = buildFoundationalSteps({
    pathway,
    hasDomainExperience,
    language,
  });

  for (const step of foundationalSteps) {
    step.sequence_order = seqOrder++;
    const saved = savedProgress[step.step_id];
    if (saved) {
      step.status = saved.status;
      step.completed_at = saved.completed_at;
    }
    steps.push(step);
  }

  // -------------------------------------------------------------------------
  // Stage 2: Individual Skills & Competency Development (Targeted Gaps)
  // -------------------------------------------------------------------------
  if (missingSkills.length > 0) {
    // Generate tailored steps for missing core competencies
    for (const req of missingSkills) {
      const stepId = `${pathway.pathway_id}-skill-${req.skill_id}`;
      const saved = savedProgress[stepId];

      steps.push({
        step_id: stepId,
        sequence_order: seqOrder++,
        stage: "skill_building",
        title: isTe
          ? `${req.name_te || req.name} — నైపుణ్యాభివృద్ధి & అభ్యాసం`
          : `Core Skill: ${req.name}`,
        title_te: `${req.name_te || req.name} — నైపుణ్యాభివృద్ధి & అభ్యాసం`,
        learning_objective: isTe
          ? `${req.name_te || req.name} లో ప్రాథమిక మరియు ఆచరణాత్మక విధానాలను క్రమపద్ధతిలో నేర్చుకోవడం.`
          : `Acquire practical techniques, tools, and best practices for ${req.name}.`,
        learning_objective_te: `${req.name_te || req.name} లో ప్రాథమిక మరియు ఆచరణాత్మక విధానాలను క్రమపద్ధతిలో నేర్చుకోవడం.`,
        skill_id: req.skill_id,
        skill_name: req.name,
        skill_name_te: req.name_te || req.name,
        explanation: req.description,
        explanation_te: req.description_te || req.description,
        practice_task: isTe
          ? `${req.name_te || req.name} కు సంబంధించిన సాధనలను తీసుకొని, కనీసం 2-3 సార్లు ప్రయోగాత్మకంగా సాధన చేయండి.`
          : `Complete a targeted hands-on exercise practicing the primary operations required for ${req.name}.`,
        practice_task_te: `${req.name_te || req.name} కు సంబంధించిన సాధనలను తీసుకొని, కనీసం 2-3 సార్లు ప్రయోగాత్మకంగా సాధన చేయండి.`,
        why_included: `Directly bridges your identified skill gap in "${req.name}", a mandatory competency for ${pathway.title}.`,
        why_included_te: `${pathway.title_te} మార్గానికి తప్పనిసరి అయిన "${req.name_te || req.name}" నైపుణ్య అంతరాన్ని పూరించడానికి ఈ అడుగు చేర్చబడింది.`,
        estimated_duration: "6 hours (estimate)",
        estimated_duration_te: "6 గంటలు (అంచనా)",
        estimated_hours: 6,
        status: saved?.status || "not_started",
        completed_at: saved?.completed_at,
        resource: VERIFIED_RESOURCES.skill_india_digital,
      });
    }
  }

  // Handle unconfirmed skills (skills mentioned but needing confirmation)
  for (const req of unconfirmedSkills) {
    const stepId = `${pathway.pathway_id}-confirm-${req.skill_id}`;
    const saved = savedProgress[stepId];

    steps.push({
      step_id: stepId,
      sequence_order: seqOrder++,
      stage: "skill_building",
      title: isTe
        ? `${req.name_te || req.name} — నైపుణ్య నిర్ధారణ & సాధన`
        : `Guided Verification: ${req.name}`,
      title_te: `${req.name_te || req.name} — నైపుణ్య నిర్ధారణ & సాధన`,
      learning_objective: isTe
        ? `మీ గత అనుభవాన్ని సరిచూసుకొని, ${req.name_te || req.name} లో మీ ప్రావీణ్యాన్ని నిరూపించుకోవడం.`
        : `Demonstrate your practical competency in ${req.name} through a self-verification exercise.`,
      learning_objective_te: `మీ గత అనుభవాన్ని సరిచూసుకొని, ${req.name_te || req.name} లో మీ ప్రావీణ్యాన్ని నిరూపించుకోవడం.`,
      skill_id: req.skill_id,
      skill_name: req.name,
      skill_name_te: req.name_te || req.name,
      explanation: isTe
        ? `మీరు ఈ నైపుణ్యం గురించి ప్రస్తావించారు. ఆచరణాత్మక పని ద్వారా మీ నైపుణ్యాన్ని నిర్ధారించుకోండి.`
        : `You reported familiarity with this skill in your assessment. Review modern standards and verify hands-on execution.`,
      explanation_te: `మీరు ఈ నైపుణ్యం గురించి ప్రస్తావించారు. ఆచరణాత్మక పని ద్వారా మీ నైపుణ్యాన్ని నిర్ధారించుకోండి.`,
      practice_task: isTe
        ? `ఒక నిర్దిష్ట పనిని పూర్తి చేసి, మీ నైపుణ్య ప్రొఫైల్‌లో 'ధృవీకరించబడింది'గా గుర్తించడానికి సిద్ధం చేయండి.`
        : `Execute a structured sample task and self-verify against standard quality benchmarks.`,
      practice_task_te: `ఒక నిర్దిష్ట పనిని పూర్తి చేసి, మీ నైపుణ్య ప్రొఫైల్‌లో 'ధృవీకరించబడింది'గా గుర్తించడానికి సిద్ధం చేయండి.`,
      why_included: `You indicated familiarity with "${req.name}". This step validates your hands-on mastery before practical fieldwork.`,
      why_included_te: `మీరు "${req.name_te || req.name}" గురించి ప్రస్తావించారు. పూర్తి క్షేత్రస్థాయి పనికి ముందు దీనిని నిర్ధారించుకోవడానికి ఇది ఉపయోగపడుతుంది.`,
      estimated_duration: "3 hours (estimate)",
      estimated_duration_te: "3 గంటలు (అంచనా)",
      estimated_hours: 3,
      status: saved?.status || "not_started",
      completed_at: saved?.completed_at,
    });
  }

  // If user has NO skill gaps (e.g. 100% readiness), do NOT give beginner content!
  // Instead, offer advanced optimization & small-enterprise steps!
  if (missingSkills.length === 0 && unconfirmedSkills.length === 0) {
    const stepId = `${pathway.pathway_id}-step-advanced-mastery`;
    const saved = savedProgress[stepId];

    steps.push({
      step_id: stepId,
      sequence_order: seqOrder++,
      stage: "skill_building",
      title: "Advanced Technique Optimization & Quality Control",
      title_te: "ఉన్నత నైపుణ్యాల నిర్వహణ & నాణ్యతా ప్రమాణాలు",
      learning_objective: "Refine existing competencies to meet professional commercial and export-grade benchmarks.",
      learning_objective_te: "మీరు ఇప్పటికే కలిగి ఉన్న నైపుణ్యాలను అత్యున్నత నాణ్యతా ప్రమాణాలతో మెరుగుపరచడం.",
      skill_name: "Advanced Professional Standards",
      skill_name_te: "ఉన్నత వృత్తిపరమైన ప్రమాణాలు",
      explanation:
        "You have already demonstrated all required core competencies for this pathway. Rather than repeating beginner exercises, this step focuses on commercial speed, waste reduction, and quality compliance.",
      explanation_te:
        "మీరు ఈ మార్గానికి అవసరమైన అన్ని ప్రధాన నైపుణ్యాలను ఇప్పటికే కలిగి ఉన్నారు. ప్రారంభ స్థాయి పాఠాలకు బదులుగా నాణ్యత, వేగం మరియు కస్టమర్ సంతృప్తిని పెంచే ఉన్నత మెళకువలను సాధన చేయండి.",
      practice_task:
        "Produce a commercial-grade sample under standard turnaround time limits, measuring material efficiency and finish.",
      practice_task_te:
        "ఒక వాణిజ్య స్థాయి నమూనాను నిర్ణీత సమయంలో పూర్తి చేసి, లోపాలు లేకుండా నాణ్యతను పరీక్షించండి.",
      why_included:
        "Because your profile already demonstrates all mandatory skills, this advanced step develops competitive commercial edge rather than redundant basics.",
      why_included_te:
        "మీ ప్రొఫైల్ ఇప్పటికే అన్ని ప్రధాన నైపుణ్యాలను కలిగి ఉన్నందున, పునరావృత పాఠాలకు బదులుగా వాణిజ్య నైపుణ్యాన్ని పెంపొందించడానికి ఇది చేర్చబడింది.",
      estimated_duration: "5 hours (estimate)",
      estimated_duration_te: "5 గంటలు (అంచనా)",
      estimated_hours: 5,
      status: saved?.status || "not_started",
      completed_at: saved?.completed_at,
      resource: VERIFIED_RESOURCES.skill_india_digital,
    });
  }

  // -------------------------------------------------------------------------
  // Stage 3: Guided Practice & Mentored Exercises
  // -------------------------------------------------------------------------
  {
    const stepId = `${pathway.pathway_id}-step-guided-practice`;
    const saved = savedProgress[stepId];

    steps.push({
      step_id: stepId,
      sequence_order: seqOrder++,
      stage: "guided_practice",
      title: "Guided Simulation & Troubleshooting Exercise",
      title_te: "పర్యవేక్షణలో ప్రయోగాత్మక సాధన & లోపాల పరిష్కారం",
      learning_objective: "Identify and resolve typical faults, measurement errors, or operational snags in a controlled setting.",
      learning_objective_te: "వాస్తవ పరిస్థితుల్లో సాధారణంగా ఎదురయ్యే సమస్యలను గుర్తించి, పరిష్కరించడం నేర్చుకోవడం.",
      skill_name: "Troubleshooting & Problem Solving",
      skill_name_te: "సమస్యల పరిష్కారం & తనిఖీ",
      explanation:
        "Real-world operations inevitably face unexpected defects, worn parts, or client changes. Practicing diagnostic routines builds true professional resilience.",
      explanation_te:
        "నిజ జీవిత పనిలో ఆకస్మిక లోపాలు రావడం సహజం. వాటిని ముందుగానే ఊహించి సరైన సాధనాలతో సరిచేయడం ఈ అభ్యాస లక్ష్యం.",
      practice_task:
        "Follow a step-by-step diagnostic checklist to simulate, isolate, and repair 3 common errors or equipment snags.",
      practice_task_te:
        "3 సాధారణ లోపాలను (ఉదా: సరికాని కొలత, విద్యుత్ లూజ్ కాంటాక్ట్, లేదా నీటి పారుదల లీకేజీ) పరిశీలించి సరిచేసే చెక్‌లిస్ట్‌ను పూర్తి చేయండి.",
      why_included:
        "Bridges isolated skill mastery into real-world troubleshooting agility in safe, controlled practice.",
      why_included_te:
        "నేర్చుకున్న నైపుణ్యాలను వాస్తవ పరిస్థితుల్లో నమ్మకంగా ప్రయోగించడానికి ఈ సాధన సహాయపడుతుంది.",
      estimated_duration: "4 hours (estimate)",
      estimated_duration_te: "4 గంటలు (అంచనా)",
      estimated_hours: 4,
      status: saved?.status || "not_started",
      completed_at: saved?.completed_at,
    });
  }

  // -------------------------------------------------------------------------
  // Stage 4: Practical Application (Capstone Real-World Project)
  // -------------------------------------------------------------------------
  {
    const stepId = `${pathway.pathway_id}-step-capstone`;
    const saved = savedProgress[stepId];

    const typicalAct = pathway.typical_activities?.[0] || "Execute an end-to-end practical client work assignment.";
    const typicalActTe = pathway.typical_activities_te?.[0] || typicalAct;

    steps.push({
      step_id: stepId,
      sequence_order: seqOrder++,
      stage: "practical_application",
      title: isTe
        ? `క్షేత్రస్థాయి ప్రాజెక్ట్: ${pathway.title_te}`
        : `Field Project: ${pathway.title}`,
      title_te: `క్షేత్రస్థాయి ప్రాజెక్ట్: ${pathway.title_te}`,
      learning_objective: isTe
        ? `ఆరంభం నుండి ముగింపు వరకు ఒక పూర్తి వాస్తవ ప్రాజెక్ట్‌ను విజయవంతంగా పూర్తి చేయడం.`
        : `Deliver a complete, tangible real-world work assignment demonstrating end-to-end vocational competence.`,
      learning_objective_te: `ఆరంభం నుండి ముగింపు వరకు ఒక పూర్తి వాస్తవ ప్రాజెక్ట్‌ను విజయవంతంగా పూర్తి చేయడం.`,
      skill_name: "Practical Vocational Project Execution",
      skill_name_te: "ఆచరణాత్మక ప్రాజెక్ట్ నిర్వహణ",
      explanation: isTe
        ? `ఈ అడుగులో మీరు నేర్చుకున్న అన్ని అంశాలను ఒకేచోట చేర్చి వాస్తవ జీవనోపాధి పనిని నిర్వహిస్తారు: ${typicalActTe}`
        : `In this capstone stage, you synthesize all acquired skills into a complete work deliverable: ${typicalAct}`,
      explanation_te: `ఈ అడుగులో మీరు నేర్చుకున్న అన్ని అంశాలను ఒకేచోట చేర్చి వాస్తవ జీవనోపాధి పనిని నిర్వహిస్తారు: ${typicalActTe}`,
      practice_task: isTe
        ? `పూర్తి స్థాయి ప్రాజెక్ట్‌ను పూర్తి చేయండి (ఉదా: ఒక వస్త్రాన్ని పూర్తిగా కుట్టడం, ఒక సోలార్ సర్క్యూట్‌ను అమర్చడం, లేదా ఒక ఎకరం పంటకు నీటి పారుదల నిర్వహించడం). ఫోటో లేదా పని రికార్డును భద్రపరచండి.`
        : `Produce one complete, verifiable deliverable representing your target livelihood (e.g. fully finished garment, operating electrical circuit, cultivated farm bed, or validated ledger). Document photos or receipts as portfolio evidence.`,
      practice_task_te: `పూర్తి స్థాయి ప్రాజెక్ట్‌ను పూర్తి చేయండి (ఉదా: ఒక వస్త్రాన్ని పూర్తిగా కుట్టడం, ఒక సోలార్ సర్క్యూట్‌ను అమర్చడం, లేదా ఒక ఎకరం పంటకు నీటి పారుదల నిర్వహించడం). ఫోటో లేదా పని రికార్డును భద్రపరచండి.`,
      why_included:
        "Provides tangible proof of capability for local customers, enterprise launch, or job placement interviews.",
      why_included_te:
        "స్థానిక కస్టమర్ల నమ్మకాన్ని పొందడానికి లేదా ఉద్యోగ ఇంటర్వ్యూలలో మీ ప్రతిభను చూపించడానికి ఈ ప్రాజెక్ట్ రుజువుగా నిలుస్తుంది.",
      estimated_duration: "8 hours (estimate)",
      estimated_duration_te: "8 గంటలు (అంచనా)",
      estimated_hours: 8,
      status: saved?.status || "not_started",
      completed_at: saved?.completed_at,
      resource: VERIFIED_RESOURCES.nqr_registry,
    });
  }

  // -------------------------------------------------------------------------
  // Stage 5: Readiness Assessment & Livelihood Transition Planning
  // -------------------------------------------------------------------------
  {
    const stepId = `${pathway.pathway_id}-step-readiness-assessment`;
    const saved = savedProgress[stepId];

    steps.push({
      step_id: stepId,
      sequence_order: seqOrder++,
      stage: "readiness_assessment",
      title: isTe
        ? "స్వయం అంచనా & అధికారిక NSQF ప్రమాణాల సమీక్ష"
        : "Competency Self-Audit & NSQF Standards Review",
      title_te: "స్వయం అంచనా & అధికారిక NSQF ప్రమాణాల సమీక్ష",
      learning_objective: isTe
        ? "మీ నైపుణ్యాలను జాతీయ ప్రమాణాలతో సరిపోల్చుకొని, తదుపరి గుర్తింపు లేదా ఉపాధికి ప్రణాళిక వేసుకోవడం."
        : "Conduct a structured self-audit against NSQF qualification standards and plan your accredited assessment or livelihood launch.",
      learning_objective_te: "మీ నైపుణ్యాలను జాతీయ ప్రమాణాలతో సరిపోల్చుకొని, తదుపరి గుర్తింపు లేదా ఉపాధికి ప్రణాళిక వేసుకోవడం.",
      skill_name: "Vocational Readiness & Transition Planning",
      skill_name_te: "ఉపాధి సంసిద్ధత & పరివర్తన ప్రణాళిక",
      explanation: isTe
        ? "ఈ అడుగు మీ అభ్యాస పురోగతిని సమీక్షిస్తుంది. గమనిక: ఇది సమాచార స్వయం-అంచనా మాత్రమే, అధికారిక సర్టిఫికేట్ కాదు. అధికారిక సర్టిఫికేషన్ కోసం గుర్తింపు పొందిన కేంద్రాల్లో పరీక్ష రాయవలసి ఉంటుంది."
        : "This final stage reviews your readiness against official NSQF standards. IMPORTANT: This is an educational self-audit and does not confer an official certificate. Formal certification requires assessment by an accredited awarding body.",
      explanation_te:
        "ఈ అడుగు మీ అభ్యాస పురోగతిని సమీక్షిస్తుంది. గమనిక: ఇది సమాచార స్వయం-అంచనా మాత్రమే, అధికారిక సర్టిఫికేట్ కాదు. అధికారిక సర్టిఫికేషన్ కోసం గుర్తింపు పొందిన కేంద్రాల్లో పరీక్ష రాయవలసి ఉంటుంది.",
      practice_task: isTe
        ? "Module 10 లోని NSQF అర్హతలతో మీ నైపుణ్యాలను సరిపోల్చండి. స్థానిక శిక్షణా కేంద్రాలు లేదా NQR రిజిస్టర్ వివరాలను పరిశీలించి మీ ప్రయాణాన్ని కొనసాగించండి."
        : "Review your alignment scores in Module 10 NSQF Qualifications. Check nearest training centers or search NQR to prepare for formal evaluation or commercial livelihood entry.",
      practice_task_te:
        "Module 10 లోని NSQF అర్హతలతో మీ నైపుణ్యాలను సరిపోల్చండి. స్థానిక శిక్షణా కేంద్రాలు లేదా NQR రిజిస్టర్ వివరాలను పరిశీలించి మీ ప్రయాణాన్ని కొనసాగించండి.",
      why_included:
        "Empowers you with realistic awareness of where your competencies stand before taking on paying clients or formal examinations.",
      why_included_te:
        "వాస్తవ కస్టమర్ల పనులు స్వీకరించే ముందు లేదా అధికారిక పరీక్షలకు హాజరయ్యే ముందు మీ సంసిద్ధతను స్పష్టంగా తెలుసుకోవడానికి.",
      estimated_duration: "2 hours (estimate)",
      estimated_duration_te: "2 గంటలు (అంచనా)",
      estimated_hours: 2,
      status: saved?.status || "not_started",
      completed_at: saved?.completed_at,
      resource: VERIFIED_RESOURCES.nqr_registry,
    });
  }

  // Calculate Summary
  const totalSteps = steps.length;
  const completedSteps = steps.filter((s) => s.status === "completed").length;
  const inProgressSteps = steps.filter((s) => s.status === "in_progress").length;
  const notStartedSteps = steps.filter((s) => s.status === "not_started").length;
  const progressPercentage = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const estimatedTotalHours = steps.reduce((sum, s) => sum + s.estimated_hours, 0);

  const summary: LearningPathSummary = {
    total_steps: totalSteps,
    completed_steps: completedSteps,
    in_progress_steps: inProgressSteps,
    not_started_steps: notStartedSteps,
    progress_percentage: progressPercentage,
    estimated_total_hours: estimatedTotalHours,
  };

  const disclaimer =
    "This personalized learning path is an educational roadmap to guide practical skill acquisition. Completing these learning steps does not award an official NSQF qualification or certificate. Formal certification requires registration and assessment through an accredited awarding body.";
  const disclaimerTe =
    "ఈ అభ్యాస మార్గం ఆచరణాత్మక నైపుణ్యాలను పెంపొందించడానికి రూపొందించిన సమాచార విద్యా మార్గదర్శి మాత్రమే. ఈ పాఠాలను పూర్తి చేయడం వల్ల అధికారిక NSQF సర్టిఫికేట్ లభించదు. అధికారిక సర్టిఫికేషన్ కోసం గుర్తింపు పొందిన సంస్థల ద్వారా పరీక్ష రాయవలసి ఉంటుంది.";

  return {
    pathway_id: pathway.pathway_id,
    pathway_title: pathway.title,
    pathway_title_te: pathway.title_te,
    pathway_sector: pathway.sector,
    pathway_sector_te: pathway.sector_te,
    user_id: userId,
    steps,
    summary,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    disclaimer,
    disclaimer_te: disclaimerTe,
    source: "local_fallback",
  };
}

// ---------------------------------------------------------------------------
// Persistence Operations
// ---------------------------------------------------------------------------

/**
 * Loads a user's learning path for a pathway, applying saved progress.
 */
export async function loadUserLearningPath(params: {
  userId: string;
  pathway: LivelihoodPathway;
  userSkills: MappedSkillRecord[];
  gapAnalysis?: SkillGapAnalysisResult | null;
  assessmentProfile?: StructuredAssessmentProfile | null;
  language: Language;
}): Promise<PersonalizedLearningPath> {
  const { userId, pathway } = params;

  let savedProgress = getLocalProgress(userId, pathway.pathway_id);

  // Attempt to load from Supabase if configured
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("user_learning_paths" as any)
        .select("step_id, status, completed_at")
        .eq("user_id", userId)
        .eq("pathway_id", pathway.pathway_id);

      if (!error && Array.isArray(data) && data.length > 0) {
        const dbProgress: Record<string, { status: LearningStepStatus; completed_at?: string }> = {};
        for (const row of data) {
          dbProgress[row.step_id] = {
            status: row.status as LearningStepStatus,
            completed_at: row.completed_at || undefined,
          };
        }
        savedProgress = { ...savedProgress, ...dbProgress };
      }
    } catch {
      // Graceful local fallback
    }
  }

  const generated = generatePersonalizedLearningPath({
    ...params,
    savedProgress,
  });

  return generated;
}

/**
 * Updates a single learning step status and persists the change to Supabase and localStorage.
 */
export async function updateLearningStepStatus(params: {
  userId: string;
  pathwayId: string;
  stepId: string;
  status: LearningStepStatus;
}): Promise<{ ok: boolean; source: "supabase" | "local_fallback"; error?: string }> {
  const { userId, pathwayId, stepId, status } = params;

  // 1. Update localStorage immediately
  const localProg = getLocalProgress(userId, pathwayId);
  localProg[stepId] = {
    status,
    completed_at: status === "completed" ? new Date().toISOString() : undefined,
  };
  setLocalProgress(userId, pathwayId, localProg);

  if (status === "completed") {
    try {
      void trackAnalyticsEvent({
        event_name: "learning_step_completed",
        userId,
        pathwayId,
      });
    } catch {}
  }

  // 2. Persist to Supabase if configured
  if (isSupabaseConfigured()) {
    try {
      const payload: UserLearningPathProgressRecord = {
        user_id: userId,
        pathway_id: pathwayId,
        step_id: stepId,
        status,
        updated_at: new Date().toISOString(),
        completed_at: status === "completed" ? new Date().toISOString() : undefined,
      };

      const { error } = await supabase
        .from("user_learning_paths" as any)
        .upsert(payload, { onConflict: "user_id, pathway_id, step_id" });

      if (!error) {
        return { ok: true, source: "supabase" };
      }
    } catch (err: any) {
      return { ok: true, source: "local_fallback", error: err.message };
    }
  }

  return { ok: true, source: "local_fallback" };
=======
export type LearningPathStep = {
  step: number;
  objective: string;
  status: string;
  description: string;
};

export type LearningPath = {
  pathway: string;
  steps: LearningPathStep[];
};

const API_URL = (import.meta.env as Record<string, string>)['VITE_API_URL'] || 'http://127.0.0.1:8000';

export async function getLearningPaths(userId: string): Promise<LearningPath[]> {
  try {
    const res = await fetch(`${API_URL}/api/learning-path/${userId}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.learning_paths || [];
  } catch {
    return [];
  }
>>>>>>> Stashed changes
}
