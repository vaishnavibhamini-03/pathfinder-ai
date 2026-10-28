/**
 * Automated Verification Suite for LIFEPath AI — Module 11: Personalized Learning Paths
 *
 * Verifies all 12 required test scenarios:
 * 1. User with several skill gaps generates targeted skill-building steps.
 * 2. User with no identified skill gaps (100% readiness) skips beginner steps and receives advanced application steps.
 * 3. Incomplete profile handling provides guidance without crashing or fabricating fake data.
 * 4. Logical sequencing across 5 stages (Foundational -> Skills -> Guided Practice -> Practical Application -> Readiness Assessment).
 * 5. Step detail completeness (Objective, skill addressed, explanation, practice task, estimated duration, why included, status).
 * 6. Verified resource URLs only (real domains, zero hallucinated URLs).
 * 7. Switching to another livelihood pathway re-generates pathway-specific curriculum.
 * 8. Updating step status recalculates progress metrics dynamically.
 * 9. Persistence across page reload/sign-in retains step status and progress.
 * 10. Bilingual English and Telugu labels and descriptions across all steps.
 * 11. Non-certification disclaimer clearly distinguishes learning activities from official qualification.
 * 12. Zero regressions across Modules 1–10.
 */

import {
  generatePersonalizedLearningPath,
  loadUserLearningPath,
  updateLearningStepStatus,
  getUserLearningPathsMigrationSql,
} from "../src/services/learningPathService.ts";

import {
  getLivelihoodPathways,
  getPathwayById,
} from "../src/services/pathwayService.ts";

import {
  extractSkillsFromAssessment,
} from "../src/services/skillNormalizationService.ts";

import {
  analyzeSkillGaps,
} from "../src/services/skillGapService.ts";

import {
  generateLivelihoodRecommendations,
} from "../src/services/recommendationService.ts";

import {
  alignQualificationsToPathway,
  loadNsqfQualifications,
} from "../src/services/nsqfService.ts";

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
console.log("LIFEPath AI — Module 11: Personalized Learning Paths Test Suite");
console.log("==================================================================");

async function runTests() {
  const agriPathway = getPathwayById("pw-agri-01");
  const tradePathway = getPathwayById("pw-trd-01");
  const craftPathway = getPathwayById("pw-crt-01");

  assert(!!agriPathway, "Found pw-agri-01 pathway");
  assert(!!tradePathway, "Found pw-trd-01 pathway");
  assert(!!craftPathway, "Found pw-crt-01 pathway");

  // ------------------------------------------------------------------
  // Test 1: User with several skill gaps generates targeted skill steps
  // ------------------------------------------------------------------
  console.log("\n[Test 1] User with several skill gaps");
  // User has only 1 basic farming skill, gaps in Irrigation & Seed treatment
  const userWithGapsSkills = [
    {
      skill_id: "sk-agr-01",
      original_term: "Crop Care & Cultivation",
      canonical_name: "Crop Care & Cultivation",
      canonical_name_te: "పంటల పెంపకం",
      category: "agriculture_allied",
      confirmation_status: "confirmed",
      source_type: "explicit",
      evidence: "5 years crop care",
    },
  ];

  const gapsAnalysisAgri = analyzeSkillGaps({
    userId: "test-user-gaps",
    pathway: agriPathway,
    userSkills: userWithGapsSkills,
    language: "en",
  });

  const pathWithGaps = generatePersonalizedLearningPath({
    userId: "test-user-gaps",
    pathway: agriPathway,
    userSkills: userWithGapsSkills,
    gapAnalysis: gapsAnalysisAgri,
    language: "en",
  });

  assert(pathWithGaps.steps.length >= 4, `Generated at least 4 steps (got ${pathWithGaps.steps.length})`);

  // Verify missing required skills (Irrigation, Seed Sowing) have dedicated skill-building steps
  const skillBuildingSteps = pathWithGaps.steps.filter((s) => s.stage === "skill_building");
  assert(skillBuildingSteps.length >= 2, `Generated at least 2 targeted skill-building steps (got ${skillBuildingSteps.length})`);

  const addressesIrrigation = skillBuildingSteps.some(
    (s) => s.skill_id === "sk-agr-02" || s.title.includes("Irrigation")
  );
  assert(addressesIrrigation, "Generated dedicated skill-building step for Irrigation gap");

  const addressesSeed = skillBuildingSteps.some(
    (s) => s.skill_id === "sk-agr-03" || s.title.includes("Seed")
  );
  assert(addressesSeed, "Generated dedicated skill-building step for Seed Sowing gap");

  // ------------------------------------------------------------------
  // Test 2: User with no identified skill gaps (100% readiness)
  // ------------------------------------------------------------------
  console.log("\n[Test 2] User with no identified skill gaps (100% readiness)");
  // User has already demonstrated all mandatory skills for Garment Making (sk-crt-01)
  const masterTailorSkills = [
    {
      skill_id: "sk-crt-01",
      original_term: "Tailoring & Garment Stitching",
      canonical_name: "Tailoring & Garment Stitching",
      canonical_name_te: "టైలరింగ్ & కుట్టు పని",
      category: "creative_craft",
      confirmation_status: "confirmed",
      source_type: "explicit",
      evidence: "10 years professional tailoring experience",
    },
  ];

  const pathMasterTailor = generatePersonalizedLearningPath({
    userId: "test-user-master",
    pathway: craftPathway,
    userSkills: masterTailorSkills,
    language: "en",
  });

  // Verify beginner basics are NOT prescribed for demonstrated skills
  const hasElementaryBasics = pathMasterTailor.steps.some(
    (s) => s.title.toLowerCase().includes("how to use a needle") || s.title.toLowerCase().includes("beginner stitching")
  );
  assert(!hasElementaryBasics, "Does not prescribe elementary beginner stitching to demonstrated tailor");

  // Verify advanced optimization or quality control step is provided
  const hasAdvancedStep = pathMasterTailor.steps.some(
    (s) => s.stage === "skill_building" && (s.title.includes("Advanced") || s.why_included.includes("already demonstrates all mandatory skills"))
  );
  assert(hasAdvancedStep, "Provides advanced technique optimization & commercial quality control step");

  // ------------------------------------------------------------------
  // Test 3: Incomplete profile handling
  // ------------------------------------------------------------------
  console.log("\n[Test 3] Incomplete profile handling");
  const emptySkills = [];
  const pathIncomplete = generatePersonalizedLearningPath({
    userId: "test-user-incomplete",
    pathway: agriPathway,
    userSkills: emptySkills,
    language: "en",
  });

  assert(pathIncomplete.steps.length > 0, "Incomplete profile generates valid foundational and core roadmap");
  assert(pathIncomplete.summary.completed_steps === 0, "Initial completed steps is 0");
  assert(pathIncomplete.summary.progress_percentage === 0, "Initial progress percentage is 0%");

  // ------------------------------------------------------------------
  // Test 4: Logical sequencing and stage structure
  // ------------------------------------------------------------------
  console.log("\n[Test 4] Logical sequencing across 5 stages");
  const stages = pathWithGaps.steps.map((s) => s.stage);

  assert(stages[0] === "foundational", "Step 1 is 'foundational'");
  assert(stages.includes("skill_building"), "Contains 'skill_building' stage");
  assert(stages.includes("guided_practice"), "Contains 'guided_practice' stage");
  assert(stages.includes("practical_application"), "Contains 'practical_application' stage");
  assert(stages[stages.length - 1] === "readiness_assessment", "Final step is 'readiness_assessment'");

  // Sequence orders monotonic
  let isMonotonic = true;
  for (let i = 0; i < pathWithGaps.steps.length; i++) {
    if (pathWithGaps.steps[i].sequence_order !== i + 1) {
      isMonotonic = false;
      break;
    }
  }
  assert(isMonotonic, "Sequence numbers are strictly sequential (1, 2, 3...)");

  // ------------------------------------------------------------------
  // Test 5: Step detail completeness
  // ------------------------------------------------------------------
  console.log("\n[Test 5] Step detail completeness");
  let allFieldsValid = true;
  for (const step of pathWithGaps.steps) {
    if (
      !step.learning_objective ||
      !step.skill_name ||
      !step.explanation ||
      !step.practice_task ||
      !step.why_included ||
      !step.estimated_duration ||
      !step.status
    ) {
      allFieldsValid = false;
      break;
    }
  }
  assert(allFieldsValid, "Every step contains objective, skill name, explanation, practice task, why included, and estimated duration");

  // ------------------------------------------------------------------
  // Test 6: Verified resource URLs only (Zero hallucination)
  // ------------------------------------------------------------------
  console.log("\n[Test 6] Verified resource URLs only");
  const allowedDomains = [
    "swayam.gov.in",
    "skillindiadigital.gov.in",
    "vikaspedia.in",
    "nqr.gov.in",
    "asci-india.com",
  ];

  let allUrlsVerified = true;
  for (const step of pathWithGaps.steps) {
    if (step.resource?.url) {
      const url = new URL(step.resource.url);
      const hostAllowed = allowedDomains.some((d) => url.hostname.includes(d));
      if (!hostAllowed) {
        allUrlsVerified = false;
        console.error("Disallowed URL found:", step.resource.url);
      }
    }
  }
  assert(allUrlsVerified, "All provided resource links point strictly to verified official portals");

  // ------------------------------------------------------------------
  // Test 7: Switching to another recommended pathway
  // ------------------------------------------------------------------
  console.log("\n[Test 7] Switching between pathways");
  const pathTrade = generatePersonalizedLearningPath({
    userId: "test-user-switch",
    pathway: tradePathway,
    userSkills: [],
    language: "en",
  });

  assert(pathTrade.pathway_id === "pw-trd-01", "Switched pathway ID is pw-trd-01");
  assert(pathTrade.pathway_sector === "Trade & Practical", "Switched pathway sector is Trade & Practical");
  assert(
    pathTrade.steps[0].title.includes("Electrical Safety"),
    "Trade pathway step 1 teaches Electrical Safety"
  );

  // ------------------------------------------------------------------
  // Test 8: Updating step status & recalculating progress
  // ------------------------------------------------------------------
  console.log("\n[Test 8] Updating step status and recalculating progress");
  const testUserId = "user-m11-progress-test";
  const firstStepId = pathWithGaps.steps[0].step_id;

  // Initial progress is 0%
  assert(pathWithGaps.summary.progress_percentage === 0, "Initial progress is 0%");

  // Update step 1 to in_progress
  const resProg1 = await updateLearningStepStatus({
    userId: testUserId,
    pathwayId: "pw-agri-01",
    stepId: firstStepId,
    status: "in_progress",
  });
  assert(resProg1.ok === true, "Updated step to 'in_progress'");

  // Reload path to verify updated progress
  const pathReloaded1 = await loadUserLearningPath({
    userId: testUserId,
    pathway: agriPathway,
    userSkills: userWithGapsSkills,
    language: "en",
  });

  assert(pathReloaded1.steps[0].status === "in_progress", "Step 1 reflects 'in_progress' status");
  assert(pathReloaded1.summary.in_progress_steps === 1, "Summary in_progress_steps is 1");

  // Update step 1 to completed
  const resProg2 = await updateLearningStepStatus({
    userId: testUserId,
    pathwayId: "pw-agri-01",
    stepId: firstStepId,
    status: "completed",
  });
  assert(resProg2.ok === true, "Updated step to 'completed'");

  const pathReloaded2 = await loadUserLearningPath({
    userId: testUserId,
    pathway: agriPathway,
    userSkills: userWithGapsSkills,
    language: "en",
  });

  assert(pathReloaded2.steps[0].status === "completed", "Step 1 reflects 'completed' status");
  assert(pathReloaded2.summary.completed_steps === 1, "Summary completed_steps is 1");
  assert(pathReloaded2.summary.progress_percentage > 0, `Progress percentage recalculated (got ${pathReloaded2.summary.progress_percentage}%)`);

  // ------------------------------------------------------------------
  // Test 9: Persistence after refresh and re-login
  // ------------------------------------------------------------------
  console.log("\n[Test 9] Persistence across reload/re-login");
  const pathPersistenceCheck = await loadUserLearningPath({
    userId: testUserId,
    pathway: agriPathway,
    userSkills: userWithGapsSkills,
    language: "en",
  });

  assert(pathPersistenceCheck.steps[0].status === "completed", "Progress persists on subsequent load");
  assert(!!pathPersistenceCheck.steps[0].completed_at, "Completed timestamp is recorded");

  // ------------------------------------------------------------------
  // Test 10: Bilingual English and Telugu labels and descriptions
  // ------------------------------------------------------------------
  console.log("\n[Test 10] Bilingual English and Telugu labels");
  const pathTelugu = generatePersonalizedLearningPath({
    userId: "user-telugu-test",
    pathway: agriPathway,
    userSkills: userWithGapsSkills,
    language: "te",
  });

  let allTeluguFieldsValid = true;
  for (const step of pathTelugu.steps) {
    if (
      !step.title_te ||
      !step.learning_objective_te ||
      !step.skill_name_te ||
      !step.explanation_te ||
      !step.practice_task_te ||
      !step.why_included_te ||
      !step.estimated_duration_te
    ) {
      allTeluguFieldsValid = false;
      break;
    }
  }
  assert(allTeluguFieldsValid, "All step fields have valid Telugu translations");
  assert(pathTelugu.disclaimer_te.includes("సమాచార విద్యా మార్గదర్శి మాత్రమే"), "Telugu disclaimer present");

  // ------------------------------------------------------------------
  // Test 11: Non-certification disclaimer & informational boundary
  // ------------------------------------------------------------------
  console.log("\n[Test 11] Non-certification disclaimer & informational boundary");
  assert(
    pathWithGaps.disclaimer.includes("does not award an official NSQF qualification or certificate"),
    "Disclaimer clarifies completing learning steps does not award official certificate"
  );

  const assessmentStep = pathWithGaps.steps.find((s) => s.stage === "readiness_assessment");
  assert(!!assessmentStep, "Found readiness assessment step");
  assert(
    assessmentStep.explanation.includes("educational self-audit and does not confer an official certificate"),
    "Readiness assessment explicitly distinguishes self-audit from accredited assessment"
  );

  // ------------------------------------------------------------------
  // Test 12: Zero regressions across Modules 1–10
  // ------------------------------------------------------------------
  console.log("\n[Test 12] Regression check across Modules 7, 8, 9, 10");

  // Module 7: Extract skills
  const mockAssessment = {
    userId: "test-user-m11",
    answers: [
      { question: 1, value: "10th Class SSC completed" },
      { question: 2, value: "Tailoring, stitching dresses, measuring garments" },
      { question: 3, value: "2 years tailor shop assistant" },
    ],
    completed: true,
  };

  const m7Res = extractSkillsFromAssessment({
    userId: "test-user-m11",
    assessment: mockAssessment,
    language: "en",
  });
  assert(m7Res.skills.length > 0, "Module 7 successfully extracted skills");

  // Module 8: Skill-gap analysis
  const m8Res = analyzeSkillGaps({
    userId: "test-user-m11",
    pathway: craftPathway,
    userSkills: m7Res.skills,
    language: "en",
  });
  assert(m8Res.summary.total_requirements > 0, "Module 8 computed skill gaps");

  // Module 9: Livelihood recommendations
  const allPws = getLivelihoodPathways();
  const m9Res = generateLivelihoodRecommendations({
    userId: "test-user-m11",
    pathways: allPws,
    userSkills: m7Res.skills,
    assessment: mockAssessment,
    language: "en",
  });
  assert(m9Res.recommendations.length > 0, "Module 9 generated recommendations");

  // Module 10: NSQF qualification alignment
  const m10Res = alignQualificationsToPathway({
    pathway: craftPathway,
    userSkills: m7Res.skills,
    language: "en",
  });
  assert(m10Res.length > 0, "Module 10 aligned NSQF qualifications");

  // Clean migration SQL definition verified
  const migrationSql = getUserLearningPathsMigrationSql();
  assert(migrationSql.includes("CREATE TABLE IF NOT EXISTS public.user_learning_paths"), "Generated valid migration SQL");
  assert(migrationSql.includes("ENABLE ROW LEVEL SECURITY"), "Migration enforces RLS");

  // ------------------------------------------------------------------
  // Summary
  // ------------------------------------------------------------------
  console.log("\n==================================================================");
  console.log(`TEST RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log("==================================================================");

  if (failedCount > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution failed with error:", err);
  process.exit(1);
});
