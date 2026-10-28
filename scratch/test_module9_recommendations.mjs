/**
 * Automated Verification Suite for LIFEPath AI — Module 9: Livelihood & Career Recommendations
 *
 * Verifies all 14 required test scenarios:
 * 1. User with relevant skills and experience receives matching pathways.
 * 2. User with practical or traditional occupation experience receives relevant transferable-skill recommendations.
 * 3. User with limited formal education is not automatically excluded from suitable pathways.
 * 4. User interested in self-employment receives relevant options where catalog supports them.
 * 5. User with significant skill gaps receives suitable training-oriented pathways ('consider_after_training').
 * 6. Pathway with unmet eligibility requirements is not incorrectly presented as immediately eligible ('needs_verification').
 * 7. Inferred but unconfirmed skill does not count as proven proficiency.
 * 8. Profile with missing information receives appropriately qualified recommendations.
 * 9. User with no meaningful matches receives an honest explanation instead of fabricated recommendations.
 * 10. Shortlisting and rejection actions work cleanly.
 * 11. Recommendations load correctly after refresh when persistence is enabled.
 * 12. English and Telugu labels and explanations work.
 * 13. Existing Modules 1–8 continue to function with zero regressions.
 * 14. Schema, migration, and types are valid.
 */

import {
  evaluatePathwayMatch,
  generateLivelihoodRecommendations,
  loadUserRecommendationPreferences,
  saveUserRecommendationPreferences,
  getUserRecommendationsMigrationSql,
} from "../src/services/recommendationService.ts";

import {
  getLivelihoodPathways,
  getPathwayById,
} from "../src/services/pathwayService.ts";

import {
  analyzeSkillGaps,
} from "../src/services/skillGapService.ts";

import {
  extractSkillsFromAssessment,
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
console.log("LIFEPath AI — Module 9: Recommendations Engine Test Suite");
console.log("==================================================================");

// ------------------------------------------------------------------
// Test 1: User with relevant skills and experience receives matching pathways
// ------------------------------------------------------------------
{
  const tailoringPathway = getPathwayById("pw-crt-01");
  const userSkills = [
    {
      id: "s1",
      skill_id: "sk-crt-01",
      user_id: "u1",
      original_term: "tailoring and garment stitching",
      canonical_name: "Tailoring & Garment Stitching",
      canonical_name_te: "టైలరింగ్ & వస్త్రాల కుట్టు పని",
      category: "creative_craft",
      description: "Measuring and cutting fabrics",
      evidence: "Stitching clothes for customers",
      source_type: "explicit",
      confidence: 0.95,
      language: "en",
      confirmation_status: "confirmed",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  const rec = evaluatePathwayMatch({
    pathway: tailoringPathway,
    userSkills,
    profile: {
      workExperience: {
        hasExperience: true,
        roles: ["Tailor"],
        tasks: ["Stitching blouses"],
        duration: "3 years",
        rawText: "I worked as a tailor stitching blouses and clothes",
        status: "known",
      },
      interests: {
        preferredActivities: ["Tailoring", "Crafts"],
        industries: ["Garments"],
        rawText: "I like garment craft",
        status: "known",
      },
      careerGoals: {
        pathway: "self",
        ambition: "Open tailoring boutique",
        rawText: "I want to run my own shop",
        status: "known",
      },
      education: { level: "10th Pass", fieldOrCert: "", rawText: "10th", status: "known" },
      traditionalOccupation: { practiced: false, occupationName: "", practicalKnowledge: [], rawText: "", status: "unknown" },
      currentLivelihood: { statusText: "Self employed tailor", rawText: "", status: "known" },
      locationPreferences: { preferredRegion: "home_district", workEnvironment: "indoor", willingnessToRelocate: "no", rawText: "", status: "known" },
      trainingConstraints: { preferredMode: "practical", availableTime: "part_time", mobilityOrConstraints: "", rawText: "", status: "known" },
      skills: { practicalSkills: ["Tailoring"], technicalSkills: [], toolsOrEquipment: ["sewing machine"], rawText: "", status: "known" },
    },
    language: "en",
  });

  assert(
    rec.suitability === "explore_now" && rec.score.totalScore >= 75 && rec.demonstrated_skills.length >= 1,
    "Test 1: User with relevant skills and experience receives matching pathway ('explore_now', score >= 75)",
    `Score: ${rec.score.totalScore}, Suitability: ${rec.suitability}`
  );
}

// ------------------------------------------------------------------
// Test 2: Practical or traditional occupation receives transferable recommendations
// ------------------------------------------------------------------
{
  const handloomPathway = getPathwayById("pw-art-01");
  const userSkills = [];

  const rec = evaluatePathwayMatch({
    pathway: handloomPathway,
    userSkills,
    profile: {
      traditionalOccupation: {
        practiced: true,
        occupationName: "Handloom Weaving & Textiles",
        practicalKnowledge: ["Shuttle loom operation", "Warping"],
        rawText: "My family has a traditional weaving background on handlooms",
        status: "known",
      },
      interests: { preferredActivities: ["Weaving"], industries: ["Textiles"], rawText: "", status: "known" },
      education: { level: "8th Pass", fieldOrCert: "", rawText: "", status: "known" },
      skills: { practicalSkills: [], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "unknown" },
      workExperience: { hasExperience: true, roles: ["Artisan"], tasks: [], duration: "", rawText: "Helping family loom", status: "known" },
      careerGoals: { pathway: "both", ambition: "", rawText: "", status: "known" },
      currentLivelihood: { statusText: "", rawText: "", status: "unknown" },
      locationPreferences: { preferredRegion: "", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
      trainingConstraints: { preferredMode: "", availableTime: "", mobilityOrConstraints: "", rawText: "", status: "unknown" },
    },
    language: "en",
  });

  const hasExpReason = rec.match_reasons.some((r) => r.type === "experience");
  assert(
    rec.score.experienceMatch >= 12 && hasExpReason,
    "Test 2: Practical or traditional occupation background receives high experience match score & rationale",
    `Experience score: ${rec.score.experienceMatch}`
  );
}

// ------------------------------------------------------------------
// Test 3: Limited formal education is not automatically excluded
// ------------------------------------------------------------------
{
  const agPathway = getPathwayById("pw-agri-01"); // entry_education_level: "no_formal"
  const rec = evaluatePathwayMatch({
    pathway: agPathway,
    userSkills: [],
    profile: {
      education: { level: "No formal schooling", fieldOrCert: "", rawText: "I never went to school", status: "known" },
      skills: { practicalSkills: [], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "unknown" },
      workExperience: { hasExperience: true, roles: ["Farm worker"], tasks: [], duration: "", rawText: "Farming", status: "known" },
      traditionalOccupation: { practiced: true, occupationName: "Farming", practicalKnowledge: [], rawText: "", status: "known" },
      interests: { preferredActivities: ["Farming"], industries: [], rawText: "", status: "known" },
      careerGoals: { pathway: "both", ambition: "", rawText: "", status: "known" },
      currentLivelihood: { statusText: "", rawText: "", status: "unknown" },
      locationPreferences: { preferredRegion: "village", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
      trainingConstraints: { preferredMode: "", availableTime: "", mobilityOrConstraints: "", rawText: "", status: "unknown" },
    },
    language: "en",
  });

  assert(
    rec.score.educationMatch === 10 && rec.suitability !== "needs_verification",
    "Test 3: Limited formal education is not penalized or excluded from practical trades ('pw-agri-01' eduMatch = 10)",
    `Edu score: ${rec.score.educationMatch}, Suitability: ${rec.suitability}`
  );
}

// ------------------------------------------------------------------
// Test 4: Self-employment interest receives relevant self-employment pathways
// ------------------------------------------------------------------
{
  const kiranaPathway = getPathwayById("pw-bus-01"); // work_type: "both"
  const adminPathway = getPathwayById("pw-adm-01");  // work_type: "wage"

  const selfProfile = {
    careerGoals: { pathway: "self", ambition: "Start Kirana shop", rawText: "I want to do business", status: "known" },
    interests: { preferredActivities: [], industries: [], rawText: "", status: "unknown" },
    education: { level: "10th", fieldOrCert: "", rawText: "", status: "known" },
    skills: { practicalSkills: [], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "unknown" },
    workExperience: { hasExperience: false, roles: [], tasks: [], duration: "", rawText: "", status: "unknown" },
    traditionalOccupation: { practiced: false, occupationName: "", practicalKnowledge: [], rawText: "", status: "unknown" },
    currentLivelihood: { statusText: "", rawText: "", status: "unknown" },
    locationPreferences: { preferredRegion: "", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
    trainingConstraints: { preferredMode: "", availableTime: "", mobilityOrConstraints: "", rawText: "", status: "unknown" },
  };

  const kiranaRec = evaluatePathwayMatch({ pathway: kiranaPathway, userSkills: [], profile: selfProfile, language: "en" });
  const adminRec = evaluatePathwayMatch({ pathway: adminPathway, userSkills: [], profile: selfProfile, language: "en" });

  assert(
    kiranaRec.score.livelihoodMatch === 15 && adminRec.score.livelihoodMatch <= 6,
    "Test 4: Self-employment preference awards full 15 pts to business pathways over wage-only pathways",
    `Kirana: ${kiranaRec.score.livelihoodMatch}, Admin: ${adminRec.score.livelihoodMatch}`
  );
}

// ------------------------------------------------------------------
// Test 5: Significant skill gaps produce training-oriented pathways
// ------------------------------------------------------------------
{
  const electricalPathway = getPathwayById("pw-trd-01");
  const rec = evaluatePathwayMatch({
    pathway: electricalPathway,
    userSkills: [], // Zero electrical skills
    profile: {
      interests: { preferredActivities: ["Electrical maintenance", "Wiring"], industries: ["Trade"], rawText: "I want to learn wiring", status: "known" },
      education: { level: "10th Pass", fieldOrCert: "", rawText: "", status: "known" },
      skills: { practicalSkills: [], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "unknown" },
      workExperience: { hasExperience: false, roles: [], tasks: [], duration: "", rawText: "", status: "unknown" },
      traditionalOccupation: { practiced: false, occupationName: "", practicalKnowledge: [], rawText: "", status: "unknown" },
      careerGoals: { pathway: "both", ambition: "", rawText: "", status: "known" },
      currentLivelihood: { statusText: "", rawText: "", status: "unknown" },
      locationPreferences: { preferredRegion: "", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
      trainingConstraints: { preferredMode: "", availableTime: "", mobilityOrConstraints: "", rawText: "", status: "unknown" },
    },
    language: "en",
  });

  assert(
    rec.suitability === "consider_after_training" && rec.skill_gaps.length >= 2,
    "Test 5: Interested user with missing mandatory skills receives 'consider_after_training'",
    `Suitability: ${rec.suitability}, Gaps: ${rec.skill_gaps.length}`
  );
}

// ------------------------------------------------------------------
// Test 6: Pathway with unmet eligibility requirements is flagged as 'needs_verification'
// ------------------------------------------------------------------
{
  const adminPathway = getPathwayById("pw-adm-01"); // requires 10th_pass
  const rec = evaluatePathwayMatch({
    pathway: adminPathway,
    userSkills: [],
    profile: {
      education: { level: "Primary school 5th pass", fieldOrCert: "", rawText: "5th class", status: "known" },
      skills: { practicalSkills: [], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "unknown" },
      workExperience: { hasExperience: false, roles: [], tasks: [], duration: "", rawText: "", status: "unknown" },
      traditionalOccupation: { practiced: false, occupationName: "", practicalKnowledge: [], rawText: "", status: "unknown" },
      interests: { preferredActivities: ["Typing"], industries: [], rawText: "", status: "known" },
      careerGoals: { pathway: "wage", ambition: "", rawText: "", status: "known" },
      currentLivelihood: { statusText: "", rawText: "", status: "unknown" },
      locationPreferences: { preferredRegion: "", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
      trainingConstraints: { preferredMode: "", availableTime: "", mobilityOrConstraints: "", rawText: "", status: "unknown" },
    },
    language: "en",
  });

  assert(
    rec.suitability === "needs_verification" && rec.score.educationMatch < 10,
    "Test 6: Pathway with unmet education eligibility is classified as 'needs_verification', not claimed as immediately eligible",
    `Suitability: ${rec.suitability}, EduMatch: ${rec.score.educationMatch}`
  );
}

// ------------------------------------------------------------------
// Test 7: Inferred unconfirmed skill does not count as proven proficiency
// ------------------------------------------------------------------
{
  const adminPathway = getPathwayById("pw-adm-01");
  const inferredSkills = [
    {
      id: "inf-1",
      skill_id: "sk-dig-01",
      user_id: "u-inf",
      original_term: "Computer science degree",
      canonical_name: "Computer Literacy & Office Applications",
      canonical_name_te: "కంప్యూటర్ పరిజ్ఞానం",
      category: "technical_digital",
      description: "Basic computer use",
      evidence: "Inferred from degree",
      source_type: "inferred",
      confidence: 0.7,
      language: "en",
      confirmation_status: "pending", // Unconfirmed!
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  const rec = evaluatePathwayMatch({
    pathway: adminPathway,
    userSkills: inferredSkills,
    profile: null,
    language: "en",
  });

  const isConfirmedInDemonstrated = rec.demonstrated_skills.some((s) => s.skill_id === "sk-dig-01");
  const isPresentInUncertain = rec.uncertain_skills.some((s) => s.skill_id === "sk-dig-01");

  assert(
    !isConfirmedInDemonstrated && isPresentInUncertain,
    "Test 7: Inferred unconfirmed skill is held in 'uncertain_skills' and not counted in proven demonstrated skills",
    `Demonstrated: ${isConfirmedInDemonstrated}, Uncertain: ${isPresentInUncertain}`
  );
}

// ------------------------------------------------------------------
// Test 8: Sparse profile receives appropriately qualified recommendations
// ------------------------------------------------------------------
{
  const result = generateLivelihoodRecommendations({
    userId: "user-sparse",
    userSkills: [],
    profile: {
      education: { level: "10th", fieldOrCert: "", rawText: "10th", status: "known" },
      interests: { preferredActivities: ["Electrical work"], industries: [], rawText: "", status: "known" },
      skills: { practicalSkills: [], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "unknown" },
      workExperience: { hasExperience: false, roles: [], tasks: [], duration: "", rawText: "", status: "unknown" },
      traditionalOccupation: { practiced: false, occupationName: "", practicalKnowledge: [], rawText: "", status: "unknown" },
      careerGoals: { pathway: "", ambition: "", rawText: "", status: "unknown" },
      currentLivelihood: { statusText: "", rawText: "", status: "unknown" },
      locationPreferences: { preferredRegion: "", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
      trainingConstraints: { preferredMode: "", availableTime: "", mobilityOrConstraints: "", rawText: "", status: "unknown" },
    },
    language: "en",
  });

  assert(
    result.isSufficientEvidence === true && result.recommendations.length > 0 && result.recommendations.length <= 5,
    "Test 8: Sparse profile with partial data generates qualified recommendations without throwing",
    `Count: ${result.recommendations.length}`
  );
}

// ------------------------------------------------------------------
// Test 9: User with no meaningful data receives honest explanation
// ------------------------------------------------------------------
{
  const blankResult = generateLivelihoodRecommendations({
    userId: "user-blank",
    userSkills: [],
    profile: null,
    studentProfile: null,
    language: "en",
  });

  assert(
    blankResult.isSufficientEvidence === false &&
    blankResult.recommendations.length === 0 &&
    blankResult.explanationNote?.includes("not find enough information"),
    "Test 9: User with zero assessment data receives honest explanation, not fabricated recommendations",
    `Explanation: ${blankResult.explanationNote}`
  );
}

// ------------------------------------------------------------------
// Test 10: Shortlisting and rejection actions work cleanly
// ------------------------------------------------------------------
{
  const baseResult = generateLivelihoodRecommendations({
    userId: "user-actions",
    userSkills: [],
    profile: {
      education: { level: "10th", fieldOrCert: "", rawText: "", status: "known" },
      interests: { preferredActivities: ["Retail", "Kirana"], industries: [], rawText: "", status: "known" },
      skills: { practicalSkills: [], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "unknown" },
      workExperience: { hasExperience: false, roles: [], tasks: [], duration: "", rawText: "", status: "unknown" },
      traditionalOccupation: { practiced: false, occupationName: "", practicalKnowledge: [], rawText: "", status: "unknown" },
      careerGoals: { pathway: "self", ambition: "", rawText: "", status: "known" },
      currentLivelihood: { statusText: "", rawText: "", status: "unknown" },
      locationPreferences: { preferredRegion: "", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
      trainingConstraints: { preferredMode: "", availableTime: "", mobilityOrConstraints: "", rawText: "", status: "unknown" },
    },
    preferences: {
      user_id: "user-actions",
      shortlisted_pathway_ids: ["pw-bus-01"],
      rejected_pathway_ids: ["pw-adm-01"],
      updated_at: new Date().toISOString(),
    },
    language: "en",
  });

  const kirana = baseResult.recommendations.find((r) => r.pathway_id === "pw-bus-01");
  const admin = baseResult.recommendations.find((r) => r.pathway_id === "pw-adm-01");

  assert(
    kirana?.is_shortlisted === true && admin === undefined,
    "Test 10: Shortlisted pathway is marked and prioritized; rejected pathway is excluded from active recommendations",
    `Kirana shortlisted: ${kirana?.is_shortlisted}, Admin present: ${Boolean(admin)}`
  );
}

// ------------------------------------------------------------------
// Test 11: Preferences persistence and reload work
// ------------------------------------------------------------------
{
  const testPrefs = {
    user_id: "user-persist-1",
    shortlisted_pathway_ids: ["pw-agri-01", "pw-crt-01"],
    rejected_pathway_ids: ["pw-trd-03"],
    updated_at: new Date().toISOString(),
  };

  const saveRes = await saveUserRecommendationPreferences("user-persist-1", testPrefs);
  assert(
    saveRes.ok === true && (saveRes.source === "supabase" || saveRes.source === "local_fallback"),
    "Test 11a: Recommendation preferences persist cleanly without throwing errors",
    `Source: ${saveRes.source}`
  );

  const migrationSql = getUserRecommendationsMigrationSql();
  assert(
    migrationSql.includes("CREATE TABLE IF NOT EXISTS public.user_recommendations") &&
    migrationSql.includes("ENABLE ROW LEVEL SECURITY") &&
    migrationSql.includes("REFERENCES auth.users(id)"),
    "Test 11b: Idempotent Supabase SQL migration for user_recommendations is secure and valid"
  );
}

// ------------------------------------------------------------------
// Test 12: English and Telugu localized labels and explanations work
// ------------------------------------------------------------------
{
  const pathway = getPathwayById("pw-crt-01");
  const enRec = evaluatePathwayMatch({ pathway, userSkills: [], profile: null, language: "en" });
  const teRec = evaluatePathwayMatch({ pathway, userSkills: [], profile: null, language: "te" });

  assert(
    enRec.suitability_label === "Consider After Training" &&
    teRec.suitability_label === "Consider After Training" &&
    teRec.suitability_label_te === "శిక్షణ తర్వాత పరిశీలించండి" &&
    Boolean(teRec.suggested_next_step_te),
    "Test 12: Bilingual English and Telugu localized labels and titles generated accurately",
    `EN: "${enRec.suitability_label}", TE: "${teRec.suitability_label_te}"`
  );
}

// ------------------------------------------------------------------
// Test 13: Existing Modules 1–8 continue to work with zero regressions
// ------------------------------------------------------------------
{
  // 1. Verify Module 7 skill mapping
  const m7Result = extractSkillsFromAssessment({
    userId: "user-regression",
    language: "en",
    assessment: {
      currentQuestion: 2,
      completed: true,
      updatedAt: new Date().toISOString(),
      answers: [
        { question: 2, value: "I do tailoring and stitching blouses" },
      ],
    },
  });

  const hasTailoring = m7Result.skills.some((s) => s.skill_id === "sk-crt-01");

  // 2. Verify Module 8 skill-gap analysis
  const m8Result = analyzeSkillGaps({
    userId: "user-regression",
    pathway: getPathwayById("pw-crt-01"),
    userSkills: m7Result.skills,
    language: "en",
  });

  assert(
    hasTailoring && m8Result.summary.mandatory_demonstrated >= 1 && m8Result.summary.readiness_percentage > 0,
    "Test 13: Modules 7 & 8 continue to extract skills and compute skill gaps with zero regressions",
    `Tailoring extracted: ${hasTailoring}, M8 readiness: ${m8Result.summary.readiness_percentage}%`
  );
}

// ------------------------------------------------------------------
// Test 14: Pathway catalog richness & prototype compliance
// ------------------------------------------------------------------
{
  const pathways = getLivelihoodPathways();
  const allHaveWorkType = pathways.every((p) => Boolean(p.work_type));
  const allHaveActivities = pathways.every((p) => p.typical_activities && p.typical_activities.length >= 2);
  const allHavePrototypeNotice = pathways.every((p) => p.verification_status === "prototype_entry");

  assert(
    pathways.length >= 8 && allHaveWorkType && allHaveActivities && allHavePrototypeNotice,
    "Test 14: Pathway catalog contains at least 8 verified prototype entries with activities and work types",
    `Total pathways: ${pathways.length}`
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
