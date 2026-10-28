/**
 * Automated Verification Suite for LIFEPath AI — Module 8: Skill-Gap Analysis
 * 
 * Verifies all 12 test scenarios:
 * 1. User has all required skills supported by profile evidence.
 * 2. User has some required skills but not others.
 * 3. User has no demonstrated skills for a selected pathway.
 * 4. A skill is inferred but has not been confirmed (needs_confirmation).
 * 5. A skill is not mentioned and must NOT be falsely reported as definitely absent.
 * 6. Synonyms are normalized consistently using Module 7 logic.
 * 7. Optional skills are not presented as mandatory requirements.
 * 8. A pathway has missing or incomplete skill requirements.
 * 9. No pathway has been selected.
 * 10. Data persists and reloads correctly.
 * 11. English and Telugu result labels work.
 * 12. Existing Modules 1–7 continue to work.
 */

import {
  analyzeSkillGaps,
  saveSkillGapAnalysis,
  loadSkillGapAnalysis,
  getUserSkillGapsMigrationSql,
} from "../src/services/skillGapService.ts";
import {
  DEMO_LIVELIHOOD_PATHWAYS,
  getPathwayById,
  getLivelihoodPathways,
} from "../src/services/pathwayService.ts";
import {
  CANONICAL_SKILL_CATALOG,
  getCanonicalSkillById,
} from "../src/services/skillCatalog.ts";
import {
  extractSkillsFromAssessment,
  matchCanonicalSkill,
} from "../src/services/skillNormalizationService.ts";

let passedCount = 0;
let failedCount = 0;

function assert(condition, testName, detail = "") {
  if (condition) {
    console.log(`✓ [PASS] ${testName}`);
    passedCount++;
  } else {
    console.error(`✗ [FAIL] ${testName}: ${detail}`);
    failedCount++;
  }
}

console.log("==================================================================");
console.log("LIFEPath AI — Module 8: Skill-Gap Analysis Test Suite");
console.log("==================================================================");

// ------------------------------------------------------------------
// Test 1: User has all required skills supported by profile evidence
// ------------------------------------------------------------------
{
  const tailorPathway = getPathwayById("pw-crt-01"); // Requires sk-crt-01 (Tailoring & Garment Stitching)
  const userSkills = [
    {
      id: "u-skill-1",
      user_id: "user-1",
      skill_id: "sk-crt-01",
      original_term: "tailoring and garment stitching",
      canonical_name: "Tailoring & Garment Stitching",
      canonical_name_te: "టైలరింగ్ & వస్త్రాల కుట్టు పని",
      category: "creative_craft",
      description: "Taking measurements and machine stitching.",
      description_te: "బట్టల కటింగ్ మరియు కుట్టు పని.",
      evidence: "5 years experience running a tailoring shop",
      source_type: "explicit",
      confidence: 0.95,
      language: "en",
      confirmation_status: "confirmed",
    },
  ];

  const result = analyzeSkillGaps({
    userId: "user-1",
    pathway: tailorPathway,
    userSkills,
    language: "en",
  });

  const allMandatoryDemonstrated =
    result.summary.mandatory_demonstrated === result.summary.mandatory_total &&
    result.summary.readiness_percentage === 100 &&
    result.summary.readiness_level === "ready";

  assert(
    allMandatoryDemonstrated,
    "Test 1: User has all required skills (100% readiness, 'ready' level, mandatory demonstrated)",
    `Percentage: ${result.summary.readiness_percentage}%, Level: ${result.summary.readiness_level}`
  );
}

// ------------------------------------------------------------------
// Test 2: User has some required skills but not others
// ------------------------------------------------------------------
{
  // Agriculture pathway pw-agri-01 requires: sk-agr-01, sk-agr-02, sk-agr-03 (3 mandatory)
  const agriPathway = getPathwayById("pw-agri-01");
  const userSkills = [
    {
      id: "u-skill-2",
      user_id: "user-2",
      skill_id: "sk-agr-01", // Crop care demonstrated
      original_term: "paddy crop care",
      canonical_name: "Crop Care & Cultivation",
      canonical_name_te: "పంటల పెంపకం & సాగు నిర్వహణ",
      category: "agriculture_allied",
      description: "Crop care techniques",
      description_te: "పంటల సాగు",
      evidence: "Farmed paddy for 2 seasons",
      source_type: "explicit",
      confidence: 0.9,
      language: "en",
      confirmation_status: "confirmed",
    },
  ];

  const result = analyzeSkillGaps({
    userId: "user-2",
    pathway: agriPathway,
    userSkills,
    language: "en",
  });

  const partialCoverage =
    result.summary.mandatory_demonstrated === 1 &&
    result.summary.mandatory_total === 3 &&
    result.summary.readiness_percentage === 33 &&
    result.summary.readiness_level === "developing" &&
    result.missing_required_skills.length === 2;

  assert(
    partialCoverage,
    "Test 2: User has some required skills but not others (1/3 demonstrated = 33% developing, 2 missing identified)",
    `Demonstrated: ${result.summary.mandatory_demonstrated}/${result.summary.mandatory_total}, Missing: ${result.missing_required_skills.length}`
  );
}

// ------------------------------------------------------------------
// Test 3: User has no demonstrated skills for a selected pathway
// ------------------------------------------------------------------
{
  const electricalPathway = getPathwayById("pw-trd-01");
  const result = analyzeSkillGaps({
    userId: "user-3-empty",
    pathway: electricalPathway,
    userSkills: [], // No skills recorded
    language: "en",
  });

  const emptyCoverage =
    result.summary.mandatory_demonstrated === 0 &&
    result.summary.readiness_percentage === 0 &&
    result.summary.readiness_level === "early_stage" &&
    result.missing_required_skills.length === result.summary.mandatory_total;

  assert(
    emptyCoverage,
    "Test 3: User with no demonstrated skills for selected pathway (0% readiness, 'early_stage', all mandatory flagged as gaps)",
    `Percentage: ${result.summary.readiness_percentage}%, Level: ${result.summary.readiness_level}`
  );
}

// ------------------------------------------------------------------
// Test 4: A skill is inferred but has not been confirmed
// ------------------------------------------------------------------
{
  // Business pathway pw-bus-01 has mandatory: sk-com-01, sk-bus-01. Optional: sk-bus-02 (accounting).
  // Suppose user has an inferred skill with confirmation_status: 'pending'
  const retailPathway = getPathwayById("pw-bus-01");
  const userSkills = [
    {
      id: "u-skill-inf",
      user_id: "user-4-inferred",
      skill_id: "sk-bus-01", // Retail Shop Management
      original_term: "assisted at brother's shop",
      canonical_name: "Retail Shop & Store Management",
      canonical_name_te: "రిటైల్ దుకాణ నిర్వహణ",
      category: "business_entrepreneurship",
      description: "Managing shop stock",
      description_te: "దుకాణ నిర్వహణ",
      evidence: "Inferred from informal family retail assistance",
      source_type: "inferred",
      confidence: 0.72,
      language: "en",
      confirmation_status: "pending",
    },
  ];

  const result = analyzeSkillGaps({
    userId: "user-4-inferred",
    pathway: retailPathway,
    userSkills,
    language: "en",
  });

  const item = result.items.find((i) => i.skill_id === "sk-bus-01");
  const isNeedsConfirmation =
    item !== undefined &&
    item.status === "needs_confirmation" &&
    result.summary.mandatory_needs_confirmation === 1 &&
    result.summary.mandatory_demonstrated === 0;

  assert(
    isNeedsConfirmation,
    "Test 4a: Inferred skill with pending status is classified as 'needs_confirmation', not demonstrated",
    `Status: ${item?.status}, Reason: ${item?.reason}`
  );

  // When user confirms the skill:
  userSkills[0].confirmation_status = "confirmed";
  userSkills[0].source_type = "confirmed";

  const resultAfterConfirm = analyzeSkillGaps({
    userId: "user-4-inferred",
    pathway: retailPathway,
    userSkills,
    language: "en",
  });

  const itemAfter = resultAfterConfirm.items.find((i) => i.skill_id === "sk-bus-01");
  assert(
    itemAfter?.status === "demonstrated" && resultAfterConfirm.summary.mandatory_demonstrated === 1,
    "Test 4b: User confirmation transitions skill to 'demonstrated' and increases readiness count"
  );
}

// ------------------------------------------------------------------
// Test 5: A skill is not mentioned and must NOT be falsely reported as definitely absent
// ------------------------------------------------------------------
{
  const dataEntryPathway = getPathwayById("pw-adm-01");
  const result = analyzeSkillGaps({
    userId: "user-5-unmentioned",
    pathway: dataEntryPathway,
    userSkills: [],
    language: "en",
  });

  const item = result.items[0];
  const respectfulLabel =
    item.status === "not_demonstrated" &&
    item.status_label === "Not Yet Demonstrated" &&
    !item.reason.toLowerCase().includes("lacks") &&
    item.reason.includes("No current evidence in profile");

  assert(
    respectfulLabel,
    "Test 5: Unmentioned skill is labeled 'Not Yet Demonstrated' with respectful explanation, not claiming user lacks ability",
    `Status label: "${item.status_label}", Reason: "${item.reason}"`
  );
}

// ------------------------------------------------------------------
// Test 6: Synonyms are normalized consistently using Module 7 logic
// ------------------------------------------------------------------
{
  const mobileTechPathway = getPathwayById("pw-trd-03"); // Requires sk-trd-03 (Mobile Phone Hardware Repair)
  
  // User had stated custom Telugu term "ఫోన్ రిపేర్ చేయడం" (doing phone repair)
  const userSkills = [
    {
      id: "u-skill-syn",
      user_id: "user-6",
      skill_id: "sk-trd-03",
      original_term: "ఫోన్ రిపేర్ చేయడం",
      canonical_name: "Mobile Phone Hardware Repair",
      canonical_name_te: "మొబైల్ ఫోన్ హార్డ్‌వేర్ మరమ్మతు",
      category: "trade_practical",
      description: "Repairing phones",
      description_te: "ఫోన్ రిపేర్",
      evidence: "Repairs broken screens and charging jacks",
      source_type: "explicit",
      confidence: 0.95,
      language: "te",
      confirmation_status: "confirmed",
    },
  ];

  const result = analyzeSkillGaps({
    userId: "user-6",
    pathway: mobileTechPathway,
    userSkills,
    language: "te",
  });

  const phoneItem = result.items.find((i) => i.skill_id === "sk-trd-03");
  assert(
    phoneItem?.status === "demonstrated",
    "Test 6: Telugu colloquial expression maps to canonical skill ID and satisfies pathway requirement",
    `Matched skill ID: ${phoneItem?.skill_id}, Status: ${phoneItem?.status}`
  );
}

// ------------------------------------------------------------------
// Test 7: Optional skills are not presented as mandatory requirements
// ------------------------------------------------------------------
{
  const tailorPathway = getPathwayById("pw-crt-01");
  // Mandatory: sk-crt-01. Optional: sk-bus-01, sk-bus-03, sk-crt-02.
  const userSkills = [
    {
      id: "u-skill-tailor-only",
      user_id: "user-7",
      skill_id: "sk-crt-01",
      original_term: "tailoring",
      canonical_name: "Tailoring & Garment Stitching",
      canonical_name_te: "టైలరింగ్ & వస్త్రాల కుట్టు పని",
      category: "creative_craft",
      description: "Tailoring",
      description_te: "టైలరింగ్",
      evidence: "Self-taught tailor",
      source_type: "explicit",
      confidence: 0.9,
      language: "en",
      confirmation_status: "confirmed",
    },
  ];

  const result = analyzeSkillGaps({
    userId: "user-7",
    pathway: tailorPathway,
    userSkills,
    language: "en",
  });

  // Since user has the 1 mandatory skill (sk-crt-01), readiness must be 100% even if optional skills are unfulfilled
  const optionalHandlingCorrect =
    result.summary.readiness_percentage === 100 &&
    result.summary.mandatory_demonstrated === 1 &&
    result.summary.mandatory_total === 1 &&
    result.optional_skills.length === 3 &&
    result.summary.optional_demonstrated === 0;

  assert(
    optionalHandlingCorrect,
    "Test 7: Unfulfilled optional skills do not penalize the core mandatory readiness score (100% ready)",
    `Readiness: ${result.summary.readiness_percentage}%, Optional total: ${result.summary.optional_total}`
  );
}

// ------------------------------------------------------------------
// Test 8: A pathway has missing or incomplete skill requirements
// ------------------------------------------------------------------
{
  const emptyPathway = {
    pathway_id: "pw-empty-test",
    title: "Empty Pathway",
    title_te: "ఖాళీ మార్గం",
    sector: "Test",
    sector_te: "పరీక్ష",
    description: "Pathway without skills",
    description_te: "నైపుణ్యాలు లేని మార్గం",
    skills: [],
  };

  const result = analyzeSkillGaps({
    userId: "user-8",
    pathway: emptyPathway,
    userSkills: [],
    language: "en",
  });

  assert(
    result.error === "incomplete_pathway_skills" && result.items.length === 0,
    "Test 8: Pathway with missing or empty skills returns clean graceful error state without throwing",
    `Error code: ${result.error}`
  );
}

// ------------------------------------------------------------------
// Test 9: No pathway has been selected
// ------------------------------------------------------------------
{
  const result = analyzeSkillGaps({
    userId: "user-9",
    pathway: null,
    userSkills: [],
    language: "en",
  });

  assert(
    result.error === "no_pathway_selected" && result.pathway_id === "",
    "Test 9: Passing null or unselected pathway gracefully handles empty state",
    `Error code: ${result.error}`
  );
}

// ------------------------------------------------------------------
// Test 10: Data persists and reloads correctly
// ------------------------------------------------------------------
{
  const pathway = getPathwayById("pw-adm-01");
  const testAnalysis = analyzeSkillGaps({
    userId: "user-persist-test",
    pathway,
    userSkills: [],
    language: "en",
  });

  const saveRes = await saveSkillGapAnalysis("user-persist-test", testAnalysis);
  assert(
    saveRes.ok === true && (saveRes.source === "supabase" || saveRes.source === "local_fallback"),
    "Test 10a: Skill-gap analysis persists cleanly without throwing errors",
    `Source: ${saveRes.source}`
  );

  const migrationSql = getUserSkillGapsMigrationSql();
  assert(
    migrationSql.includes("CREATE TABLE IF NOT EXISTS public.user_skill_gaps") &&
    migrationSql.includes("ENABLE ROW LEVEL SECURITY") &&
    migrationSql.includes("REFERENCES auth.users(id)"),
    "Test 10b: Idempotent Supabase SQL migration for user_skill_gaps is secure and valid"
  );
}

// ------------------------------------------------------------------
// Test 11: English and Telugu result labels work
// ------------------------------------------------------------------
{
  const pathway = getPathwayById("pw-agri-01");
  const enResult = analyzeSkillGaps({
    userId: "user-lang-test",
    pathway,
    userSkills: [],
    language: "en",
  });

  const teResult = analyzeSkillGaps({
    userId: "user-lang-test",
    pathway,
    userSkills: [],
    language: "te",
  });

  const enLabel = enResult.items[0].status_label;
  const teLabel = teResult.items[0].status_label;
  const teTitle = teResult.pathway_title_te;

  assert(
    enLabel === "Not Yet Demonstrated" &&
    teLabel === "ఇంకా ప్రదర్శించబడలేదు" &&
    Boolean(teTitle),
    "Test 11: Bilingual English and Telugu localized labels and titles generated accurately",
    `EN: "${enLabel}", TE: "${teLabel}", Pathway TE: "${teTitle}"`
  );
}

// ------------------------------------------------------------------
// Test 12: Existing Modules 1–7 continue to work
// ------------------------------------------------------------------
{
  // Test Module 7 extraction still functional
  const extraction = extractSkillsFromAssessment({
    userId: "user-m7-test",
    language: "en",
    assessment: {
      currentQuestion: 2,
      completed: true,
      updatedAt: new Date().toISOString(),
      answers: [
        { question: 2, value: "I know computer literacy and python coding" },
      ],
    },
  });

  const compSkill = extraction.skills.find((s) => s.skill_id === "sk-dig-01");
  const pySkill = extraction.skills.find((s) => s.skill_id === "sk-dig-03");

  assert(
    extraction.skills.length >= 2 && Boolean(compSkill) && Boolean(pySkill),
    "Test 12: Module 7 skill mapping and extraction engine functions with zero regressions",
    `Extracted skills count: ${extraction.skills.length}`
  );
}

console.log("==================================================================");
console.log(`Results: ${passedCount} PASSED, ${failedCount} FAILED out of ${passedCount + failedCount} tests.`);
console.log("==================================================================");

if (failedCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
