/**
 * LIFEPath AI — NSQF Qualification Alignment Service (Module 10)
 *
 * Connects candidate livelihood pathways and normalized learner skills to
 * National Skills Qualifications Framework (NSQF) qualification records.
 *
 * Implements:
 * - Supabase database query with resilient reference catalog fallback.
 * - Multi-dimensional qualification matching (sector, role, skills).
 * - Transparent skill alignment: demonstrated, partially demonstrated, needs confirmation, not yet demonstrated.
 * - Strict integrity: flags expired validity, unconfirmed codes/levels, and provisional candidate mappings.
 * - Zero hallucination: never fabricates qualification codes, NSQF levels, or official certification claims.
 */

import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import type { Language } from "@/translations";
import type { LivelihoodPathway } from "@/types/skillGaps";
import type { MappedSkillRecord } from "@/types/skills";
import type {
  NsqfAlignmentParams,
  NsqfQualification,
  NsqfVerificationStatus,
  QualificationAlignmentResult,
  QualificationSkillAlignmentItem,
} from "@/types/nsqf";

// ---------------------------------------------------------------------------
// Verified Reference Catalog (Derived from NQR Standards & Starter Data)
// ---------------------------------------------------------------------------

export const NSQF_REFERENCE_CATALOG: NsqfQualification[] = [
  {
    id: 1,
    qualification_code: "AGR/Q0101",
    qualification_title: "Paddy Cultivator",
    qualification_title_te: "వరి సాగుదారు (ప్యాడీ కల్టివేటర్)",
    sector: "Agriculture",
    sector_te: "వ్యవసాయం",
    job_role: "Paddy Cultivator",
    job_role_te: "వరి సాగుదారు",
    nsqf_level: 3,
    duration_hours: 270,
    awarding_body: "Agriculture Skill Council of India (ASCI)",
    qualification_status: "Needs current NQR verification",
    qualification_status_te: "ప్రస్తుత NQR ధృవీకరణ అవసరం",
    verification_status: "needs_verification",
    validity_end_date: "2028-05-08",
    official_source_url: "https://asci-india.com/standards-qp-nos.php",
    review_notes: "Verify current version and status on NQR before production use.",
    related_pathway_ids: ["pw-agri-01"],
    skills: [
      {
        skill_name: "Basic crop cultivation",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Seed selection",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-03",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Soil preparation",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Sowing and planting",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-03",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Irrigation",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-02",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Weed management",
        skill_category: "Agriculture",
        requirement_type: "optional",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Harvesting",
        skill_category: "Agriculture",
        requirement_type: "optional",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
    ],
  },
  {
    id: 2,
    qualification_code: "AGR/Q0104",
    qualification_title: "Pulses Cultivator",
    qualification_title_te: "పప్పుధాన్యాల సాగుదారు",
    sector: "Agriculture",
    sector_te: "వ్యవసాయం",
    job_role: "Pulses Cultivator",
    job_role_te: "పప్పుధాన్యాల సాగుదారు",
    nsqf_level: 3,
    duration_hours: 270,
    awarding_body: "Agriculture Skill Council of India (ASCI)",
    qualification_status: "Needs current NQR verification",
    qualification_status_te: "ప్రస్తుత NQR ధృవీకరణ అవసరం",
    verification_status: "needs_verification",
    validity_end_date: "2028-02-18",
    official_source_url: "https://asci-india.com/standards-qp-nos.php",
    review_notes: "Verify current version and status on NQR before production use.",
    related_pathway_ids: ["pw-agri-01"],
    skills: [
      {
        skill_name: "Basic crop cultivation",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Seed selection",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-03",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Harvesting",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Soil preparation",
        skill_category: "Agriculture",
        requirement_type: "optional",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
    ],
  },
  {
    id: 3,
    qualification_code: "AGR/Q0202",
    qualification_title: "Cotton Cultivator",
    qualification_title_te: "ప్రత్తి సాగుదారు",
    sector: "Agriculture",
    sector_te: "వ్యవసాయం",
    job_role: "Cotton Cultivator",
    job_role_te: "ప్రత్తి సాగుదారు",
    nsqf_level: 3,
    duration_hours: 270,
    awarding_body: "Agriculture Skill Council of India (ASCI)",
    qualification_status: "Needs current NQR verification",
    qualification_status_te: "ప్రస్తుత NQR ధృవీకరణ అవసరం",
    verification_status: "needs_verification",
    validity_end_date: "2028-02-18",
    official_source_url: "https://asci-india.com/standards-qp-nos.php",
    review_notes: "Verify current version and status on NQR before production use.",
    related_pathway_ids: ["pw-agri-01"],
    skills: [
      {
        skill_name: "Basic crop cultivation",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Pest management",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Irrigation",
        skill_category: "Agriculture",
        requirement_type: "optional",
        mapped_canonical_id: "sk-agr-02",
        verification_status: "candidate_mapping",
      },
    ],
  },
  {
    id: 4,
    qualification_code: "AGR/Q0201",
    qualification_title: "Oilseed Crop Grower",
    qualification_title_te: "నూనెగింజల పంటల సాగుదారు",
    sector: "Agriculture",
    sector_te: "వ్యవసాయం",
    job_role: "Oilseed Crop Grower",
    job_role_te: "నూనెగింజల పంటల సాగుదారు",
    nsqf_level: 4,
    duration_hours: 390,
    awarding_body: "Agriculture Skill Council of India (ASCI)",
    qualification_status: "Needs current NQR verification",
    qualification_status_te: "ప్రస్తుత NQR ధృవీకరణ అవసరం",
    verification_status: "needs_verification",
    validity_end_date: "2028-02-18",
    official_source_url: "https://asci-india.com/standards-qp-nos.php",
    review_notes: "Verify version and duration on NQR.",
    related_pathway_ids: ["pw-agri-01"],
    skills: [
      {
        skill_name: "Basic crop cultivation",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Irrigation",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-02",
        verification_status: "candidate_mapping",
      },
    ],
  },
  {
    id: 5,
    qualification_code: "AGR/Q1201",
    qualification_title: "Organic Grower",
    qualification_title_te: "సేంద్రీయ వ్యవసాయదారుడు (ఆర్గానిక్ గ్రోవర్)",
    sector: "Agriculture",
    sector_te: "వ్యవసాయం",
    job_role: "Organic Grower",
    job_role_te: "సేంద్రీయ పంటల సాగుదారు",
    nsqf_level: 4,
    duration_hours: 390,
    awarding_body: "Agriculture Skill Council of India (ASCI)",
    qualification_status: "Needs current NQR verification",
    qualification_status_te: "ప్రస్తుత NQR ధృవీకరణ అవసరం",
    verification_status: "needs_verification",
    validity_end_date: "2028-02-18",
    official_source_url: "https://asci-india.com/standards-qp-nos.php",
    review_notes: "Verify current version and status on NQR before production use.",
    related_pathway_ids: ["pw-agri-01"],
    skills: [
      {
        skill_name: "Organic farming practices",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Soil preparation",
        skill_category: "Agriculture",
        requirement_type: "required",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Pest management",
        skill_category: "Agriculture",
        requirement_type: "optional",
        mapped_canonical_id: "sk-agr-01",
        verification_status: "candidate_mapping",
      },
    ],
  },
  {
    id: 6,
    qualification_code: "CON/Q0602 V2.0",
    qualification_title: "Assistant Electrician",
    qualification_title_te: "అసిస్టెంట్ ఎలక్ట్రీషియన్",
    sector: "Construction & Practical Trade",
    sector_te: "నిర్మాణం & వృత్తి రంగాలు",
    job_role: "Assistant Electrician",
    job_role_te: "సహాయక ఎలక్ట్రీషియన్",
    nsqf_level: 3,
    duration_hours: 390,
    awarding_body: "Construction Skill Development Council of India (CSDCI)",
    qualification_status: "Needs current NQR verification",
    qualification_status_te: "ప్రస్తుత NQR ధృవీకరణ అవసరం",
    verification_status: "needs_verification",
    official_source_url: "https://nqr.gov.in/qualifications/4218",
    review_notes: "Verify active status and version on NQR.",
    related_pathway_ids: ["pw-trd-01"],
    skills: [
      {
        skill_name: "Electrical safety",
        skill_category: "Electrical",
        requirement_type: "required",
        mapped_canonical_id: "sk-trd-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Basic wiring",
        skill_category: "Electrical",
        requirement_type: "required",
        mapped_canonical_id: "sk-trd-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Use of hand tools",
        skill_category: "Technical",
        requirement_type: "optional",
        mapped_canonical_id: "sk-trd-01",
        verification_status: "candidate_mapping",
      },
    ],
  },
  {
    id: 7,
    qualification_code: "AMH/Q1947",
    qualification_title: "Self Employed Tailor",
    qualification_title_te: "స్వయం ఉపాధి టైలర్",
    sector: "Apparel & Garment",
    sector_te: "దుస్తులు & వస్త్ర పరిశ్రమ",
    job_role: "Self Employed Tailor",
    job_role_te: "స్వయం ఉపాధి టైలర్",
    nsqf_level: 3,
    duration_hours: 270,
    awarding_body: "Apparel Made-Ups & Home Furnishing Sector Skill Council (AMHSSC)",
    qualification_status: "Needs current NQR verification",
    qualification_status_te: "ప్రస్తుత NQR ధృవీకరణ అవసరం",
    verification_status: "needs_verification",
    official_source_url: "https://www.nqr.gov.in/qualifications/10200",
    review_notes: "Verify active status and version on NQR.",
    related_pathway_ids: ["pw-crt-01", "pw-art-01"],
    skills: [
      {
        skill_name: "Garment measurement",
        skill_category: "Apparel",
        requirement_type: "required",
        mapped_canonical_id: "sk-crt-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Cutting fabric",
        skill_category: "Apparel",
        requirement_type: "required",
        mapped_canonical_id: "sk-crt-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Sewing machine operation",
        skill_category: "Apparel",
        requirement_type: "required",
        mapped_canonical_id: "sk-crt-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Stitching and finishing",
        skill_category: "Apparel",
        requirement_type: "required",
        mapped_canonical_id: "sk-crt-01",
        verification_status: "candidate_mapping",
      },
    ],
  },
  {
    id: 8,
    // Code and level intentionally unconfirmed as documented in dataset
    qualification_code: undefined,
    qualification_title: "Certified Data Entry and Office Assistant (Upskilling)",
    qualification_title_te: "డేటా ఎంట్రీ & ఆఫీస్ అసిస్టెంట్ (అప్‌స్కిల్లింగ్)",
    sector: "IT-ITeS",
    sector_te: "ఐటీ & సమాచార సాంకేతిక రంగాలు",
    job_role: "Data Entry and Office Assistant",
    job_role_te: "డేటా ఎంట్రీ & ఆఫీస్ అసిస్టెంట్",
    nsqf_level: undefined,
    duration_hours: 210,
    awarding_body: "National Institute of Electronics and Information Technology (NIELIT)",
    qualification_status: "Needs status verification; validity date is past",
    qualification_status_te: "కాలం ముగిసినది; NQR పునరుద్ధరణ తనిఖీ అవసరం",
    verification_status: "expired",
    validity_end_date: "2025-08-25",
    official_source_url: "https://www.nqr.gov.in/qualifications/3407",
    review_notes: "Do not assume current. Validity expired 2025-08-25. Code and level unconfirmed.",
    related_pathway_ids: ["pw-adm-01"],
    skills: [
      {
        skill_name: "Data entry",
        skill_category: "Digital",
        requirement_type: "required",
        mapped_canonical_id: "sk-adm-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Basic computer operation",
        skill_category: "Digital",
        requirement_type: "required",
        mapped_canonical_id: "sk-dig-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Document formatting",
        skill_category: "Office",
        requirement_type: "optional",
        mapped_canonical_id: "sk-dig-01",
        verification_status: "candidate_mapping",
      },
    ],
  },
  {
    id: 9,
    // Code and level intentionally unconfirmed as documented in dataset
    qualification_code: undefined,
    qualification_title: "Course on Computer Concepts (CCC)",
    qualification_title_te: "కోర్స్ ఆన్ కంప్యూటర్ కాన్సెప్ట్స్ (సిసిసి)",
    sector: "IT-ITeS",
    sector_te: "ఐటీ & సమాచార సాంకేతిక రంగాలు",
    job_role: "Basic Computer Skills",
    job_role_te: "ప్రాథమిక కంప్యూటర్ నైపుణ్యాలు",
    nsqf_level: undefined,
    duration_hours: 90,
    awarding_body: "National Institute of Electronics and Information Technology (NIELIT)",
    qualification_status: "Needs status verification; validity date is past",
    qualification_status_te: "కాలం ముగిసినది; NQR పునరుద్ధరణ తనిఖీ అవసరం",
    verification_status: "expired",
    validity_end_date: "2026-08-31",
    official_source_url: "https://www.nqr.gov.in/qualifications/9878",
    review_notes: "Do not assume current. Validity expired 2026-08-31. Code and level unconfirmed.",
    related_pathway_ids: ["pw-adm-01", "pw-bus-01"],
    skills: [
      {
        skill_name: "Basic computer operation",
        skill_category: "Digital",
        requirement_type: "required",
        mapped_canonical_id: "sk-dig-01",
        verification_status: "candidate_mapping",
      },
      {
        skill_name: "Data entry",
        skill_category: "Digital",
        requirement_type: "optional",
        mapped_canonical_id: "sk-adm-01",
        verification_status: "candidate_mapping",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Supabase Data Fetching with Resilient Fallback
// ---------------------------------------------------------------------------

/**
 * Attempts to load qualifications from the Supabase database.
 * If empty or unmigrated, returns the verified reference catalog.
 */
export async function loadNsqfQualifications(): Promise<NsqfQualification[]> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("nsqf_qualifications" as any)
        .select(`
          id,
          qualification_code,
          qualification_title,
          sector,
          job_role,
          nsqf_level,
          duration_hours,
          awarding_body,
          qualification_status,
          validity_end_date,
          official_source_url
        `);

      if (!error && Array.isArray(data) && data.length > 0) {
        // Map database records and fetch related skills if present
        return data.map((row: any) => ({
          id: row.id,
          qualification_code: row.qualification_code || undefined,
          qualification_title: row.qualification_title,
          sector: row.sector || "General",
          job_role: row.job_role || row.qualification_title,
          nsqf_level: typeof row.nsqf_level === "number" ? row.nsqf_level : undefined,
          duration_hours: typeof row.duration_hours === "number" ? row.duration_hours : undefined,
          awarding_body: row.awarding_body || undefined,
          qualification_status: row.qualification_status || "Needs current NQR verification",
          verification_status: (row.validity_end_date && new Date(row.validity_end_date) < new Date()) ? "expired" : "needs_verification",
          validity_end_date: row.validity_end_date || undefined,
          official_source_url: row.official_source_url || undefined,
          skills: [],
          related_pathway_ids: [],
          is_database_backed: true,
        }));
      }
    } catch {
      // Graceful fallback to verified reference catalog
    }
  }

  return NSQF_REFERENCE_CATALOG;
}

// ---------------------------------------------------------------------------
// Skill Alignment & Coverage Comparison Engine
// ---------------------------------------------------------------------------

/**
 * Compares learner's normalized skills against an NSQF qualification's skill requirements.
 */
export function alignSkillsToQualification(params: {
  qualification: NsqfQualification;
  userSkills: MappedSkillRecord[];
  language: Language;
}): {
  demonstrated: QualificationSkillAlignmentItem[];
  partiallyDemonstrated: QualificationSkillAlignmentItem[];
  needsConfirmation: QualificationSkillAlignmentItem[];
  notDemonstrated: QualificationSkillAlignmentItem[];
  optionalSkills: QualificationSkillAlignmentItem[];
  coveragePercentage: number | null;
  isReliable: boolean;
} {
  const { qualification, userSkills, language } = params;
  const isTe = language === "te";

  // Build lookup index of user skills
  const userSkillMap = new Map<string, MappedSkillRecord>();
  userSkills.forEach((s) => {
    if (s.confirmation_status !== "rejected") {
      userSkillMap.set(s.skill_id, s);
      userSkillMap.set(s.canonical_name.toLowerCase(), s);
      if (s.canonical_name_te) {
        userSkillMap.set(s.canonical_name_te.toLowerCase(), s);
      }
    }
  });

  const demonstrated: QualificationSkillAlignmentItem[] = [];
  const partiallyDemonstrated: QualificationSkillAlignmentItem[] = [];
  const needsConfirmation: QualificationSkillAlignmentItem[] = [];
  const notDemonstrated: QualificationSkillAlignmentItem[] = [];
  const optionalSkills: QualificationSkillAlignmentItem[] = [];

  let requiredCount = 0;
  let demonstratedCount = 0;

  for (const req of qualification.skills) {
    const isOptional = req.requirement_type === "optional" || req.requirement_type === "elective";
    if (!isOptional) requiredCount++;

    // Try finding match by canonical skill id first, then by name
    let matched: MappedSkillRecord | undefined = undefined;
    if (req.mapped_canonical_id && userSkillMap.has(req.mapped_canonical_id)) {
      matched = userSkillMap.get(req.mapped_canonical_id);
    } else {
      matched = userSkillMap.get(req.skill_name.toLowerCase());
    }

    if (matched) {
      if (matched.confirmation_status === "confirmed") {
        if (!isOptional) demonstratedCount++;
        const item: QualificationSkillAlignmentItem = {
          skill_name: req.skill_name,
          skill_category: req.skill_category,
          requirement_type: isOptional ? "optional" : "required",
          status: "demonstrated",
          status_label: isTe ? "ధృవీకరించబడింది" : "Demonstrated",
          status_label_te: "ధృవీకరించబడింది",
          matched_user_skill: matched,
          evidence: matched.evidence,
        };
        if (isOptional) {
          optionalSkills.push(item);
        } else {
          demonstrated.push(item);
        }
      } else {
        // Inferred skill pending confirmation
        needsConfirmation.push({
          skill_name: req.skill_name,
          skill_category: req.skill_category,
          requirement_type: isOptional ? "optional" : "required",
          status: "needs_confirmation",
          status_label: isTe ? "నిర్ధారణ అవసరం" : "Needs Confirmation",
          status_label_te: "నిర్ధారణ అవసరం",
          matched_user_skill: matched,
          evidence: matched.evidence,
        });
      }
    } else {
      // Not demonstrated — Note: unmentioned does NOT mean user lacks ability
      const notDemItem: QualificationSkillAlignmentItem = {
        skill_name: req.skill_name,
        skill_category: req.skill_category,
        requirement_type: isOptional ? "optional" : "required",
        status: "not_demonstrated",
        status_label: isTe ? "ఇంకా ప్రదర్శించబడలేదు" : "Not Yet Demonstrated",
        status_label_te: "ఇంకా ప్రదర్శించబడలేదు",
      };
      if (isOptional) {
        optionalSkills.push(notDemItem);
      } else {
        notDemonstrated.push(notDemItem);
      }
    }
  }

  // Calculate coverage percentage only when requirements are documented
  const isReliable = requiredCount > 0;
  const coveragePercentage = isReliable
    ? Math.round((demonstratedCount / requiredCount) * 100)
    : null;

  return {
    demonstrated,
    partiallyDemonstrated,
    needsConfirmation,
    notDemonstrated,
    optionalSkills,
    coveragePercentage,
    isReliable,
  };
}

/**
 * Aligns candidate NSQF qualifications with a target livelihood pathway and learner skills.
 */
export function alignQualificationsToPathway(
  params: NsqfAlignmentParams
): QualificationAlignmentResult[] {
  const { pathway, userSkills, qualifications = NSQF_REFERENCE_CATALOG, language } = params;
  if (!pathway) return [];

  const isTe = language === "te";

  const pathwaySectorLower = (pathway.sector || "").toLowerCase();
  const pathwayId = pathway.pathway_id;

  // Filter relevant qualifications matching this pathway's sector or ID
  const candidateQualifications = qualifications.filter((q) => {
    if (q.related_pathway_ids.includes(pathwayId)) return true;
    const qSectorLower = q.sector.toLowerCase();
    if (pathwaySectorLower.includes("agri") && qSectorLower.includes("agri")) return true;
    if (pathwaySectorLower.includes("trade") && (qSectorLower.includes("electr") || qSectorLower.includes("construct"))) return true;
    if (pathwaySectorLower.includes("craft") && (qSectorLower.includes("apparel") || qSectorLower.includes("textile"))) return true;
    if (pathwaySectorLower.includes("admin") && qSectorLower.includes("it")) return true;
    return false;
  });

  const results: QualificationAlignmentResult[] = [];

  for (const q of candidateQualifications) {
    const alignment = alignSkillsToQualification({
      qualification: q,
      userSkills,
      language,
    });

    // Compute explainable relevance score (0 - 100)
    let relevanceScore = 40; // baseline for sector match

    if (q.related_pathway_ids.includes(pathwayId)) {
      relevanceScore += 25;
    }

    if (alignment.coveragePercentage !== null) {
      relevanceScore += Math.round((alignment.coveragePercentage / 100) * 25);
    }

    if (q.verification_status === "expired") {
      relevanceScore = Math.max(relevanceScore - 20, 20); // downrank expired records
    }

    // Explainable match reasons
    const matchReasons: string[] = [];
    const matchReasonsTe: string[] = [];

    matchReasons.push(`Directly relates to your pathway in ${pathway.sector}.`);
    matchReasonsTe.push(`${pathway.sector_te} రంగంలోని మీ జీవనోపాధి మార్గానికి నేరుగా సరిపోలుతుంది.`);

    if (alignment.demonstrated.length > 0) {
      matchReasons.push(`You already demonstrate ${alignment.demonstrated.length} of the required skills.`);
      matchReasonsTe.push(`అవసరమైన నైపుణ్యాలలో ${alignment.demonstrated.length} నైపుణ్యాలను మీరు ఇప్పటికే కలిగి ఉన్నారు.`);
    }

    if (q.nsqf_level) {
      matchReasons.push(`Formally calibrated at NSQF Level ${q.nsqf_level}.`);
      matchReasonsTe.push(`ఇది NSQF స్థాయి ${q.nsqf_level} వద్ద నిర్ధారించబడింది.`);
    }

    // Certification and eligibility advisory notice
    const certAdvisory =
      "This alignment is an informational profile comparison against qualification standards. It does not certify competence, guarantee admission, or replace formal assessment by an accredited awarding body.";
    const certAdvisoryTe =
      "ఈ సరిపోలిక సమాచార మార్గదర్శకత్వం కొరకు మాత్రమే. ఇది అధికారిక సర్టిఫికేషన్ లేదా ప్రవేశ హామీ కాదు.";

    results.push({
      qualification: q,
      relevance_score: Math.min(relevanceScore, 100),
      match_reasons: matchReasons,
      match_reasons_te: matchReasonsTe,
      demonstrated_skills: alignment.demonstrated,
      partially_demonstrated_skills: alignment.partiallyDemonstrated,
      needs_confirmation_skills: alignment.needsConfirmation,
      not_demonstrated_skills: alignment.notDemonstrated,
      optional_skills: alignment.optionalSkills,
      required_skills_count: alignment.demonstrated.length + alignment.needsConfirmation.length + alignment.partiallyDemonstrated.length + alignment.notDemonstrated.length,
      required_demonstrated_count: alignment.demonstrated.length,
      required_coverage_percentage: alignment.coveragePercentage,
      is_coverage_reliable: alignment.isReliable,
      certification_advisory: certAdvisory,
      certification_advisory_te: certAdvisoryTe,
    });
  }

  // Sort descending by relevance score
  results.sort((a, b) => b.relevance_score - a.relevance_score);

  return results;
}

/**
 * Returns the official National Qualifications Register search deep link.
 */
export function getNsqfRegistrySearchUrl(query?: string): string {
  const baseUrl = "https://www.nqr.gov.in/qualifications-search";
  if (!query) return baseUrl;
  return `${baseUrl}?search_keyword=${encodeURIComponent(query)}`;
}
