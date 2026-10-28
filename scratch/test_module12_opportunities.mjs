/**
 * LIFEPath AI — Module 12: Local Livelihood Opportunities Test Suite
 *
 * Automated verification of:
 * 1. Complete profile & pathway personalization
 * 2. User with no saved location
 * 3. Incomplete profile handling
 * 4. Multi-parameter searching and filtering (location, category, keyword, work type)
 * 5. No matching results & official portal alternatives
 * 6. Official traceable URLs (.gov.in / authorized state portals)
 * 7. Verification types, last-checked timestamps, and guidance notes
 * 8. Error handling and resilient fallbacks
 * 9. Bilingual English & Telugu parity
 * 10. Voice assistant natural language intent parsing (EN & TE)
 * 11. Saved bookmarks persistence & user isolation
 * 12. Regression checks across Modules 7, 8, 9, 10, and 11
 */

import assert from "node:assert";
import {
  VERIFIED_OPPORTUNITIES,
  getPersonalizedOpportunities,
  parseVoiceOpportunityIntent,
  loadUserBookmarks,
  toggleOpportunityBookmark,
  getUserSavedOpportunitiesMigrationSql,
} from "../src/services/opportunityService.ts";
import { DEMO_LIVELIHOOD_PATHWAYS } from "../src/services/pathwayService.ts";
import { extractSkillsFromAssessment } from "../src/services/skillNormalizationService.ts";
import { analyzeSkillGaps } from "../src/services/skillGapService.ts";
import { generateLivelihoodRecommendations } from "../src/services/recommendationService.ts";
import { alignQualificationsToPathway } from "../src/services/nsqfService.ts";
import { generatePersonalizedLearningPath } from "../src/services/learningPathService.ts";

console.log("==================================================================");
console.log("LIFEPath AI — Module 12: Local Livelihood Opportunities Test Suite");
console.log("==================================================================");

let passedCount = 0;
function testAssert(condition, message) {
  assert(condition, message);
  passedCount++;
  console.log(`✓ [PASS] ${message}`);
}

async function runTests() {
  const agriPathway = DEMO_LIVELIHOOD_PATHWAYS.find((p) => p.pathway_id === "pw-agri-01");
  const tradePathway = DEMO_LIVELIHOOD_PATHWAYS.find((p) => p.pathway_id === "pw-trd-01");
  const craftPathway = DEMO_LIVELIHOOD_PATHWAYS.find((p) => p.pathway_id === "pw-crt-01");

  testAssert(!!agriPathway, "Found pw-agri-01 pathway");
  testAssert(!!tradePathway, "Found pw-trd-01 pathway");
  testAssert(!!craftPathway, "Found pw-crt-01 pathway");

  // ------------------------------------------------------------------
  // Test 1: User with complete profile and selected pathway
  // ------------------------------------------------------------------
  console.log("\n[Test 1] User with complete profile and selected livelihood pathway");
  const completeProfile = {
    full_name: "Ramesh Naidu",
    identifier: "9876543210",
    preferred_language: "en",
    highest_education: "10th Class",
    qualification: "SSC",
    additional_education: "",
    existing_skills: "Farming, Irrigation, Soil preparation",
    technical_skills: "Water pump maintenance",
    vocational_skills: "Organic composting",
    work_experience: "5 years farm work",
    traditional_occupation: "Farming",
    current_livelihood: "Farmer",
    areas_of_interest: "Organic farming, drip irrigation",
    career_interests: "Modern crop management",
    employment_preference: "self",
  };

  const completeAssessmentProfile = {
    education: { level: "10th", fieldOrCert: "", rawText: "10th", status: "known" },
    skills: { practicalSkills: ["Farming"], technicalSkills: [], toolsOrEquipment: [], rawText: "", status: "known" },
    workExperience: { hasExperience: true, roles: ["Farmer"], tasks: [], duration: "5 years", rawText: "", status: "known" },
    traditionalOccupation: { practiced: true, occupationName: "Agriculture", practicalKnowledge: [], rawText: "", status: "known" },
    currentLivelihood: { statusText: "Farmer", rawText: "", status: "known" },
    interests: { preferredActivities: ["Organic farming"], industries: ["Agriculture"], rawText: "", status: "known" },
    careerGoals: { pathway: "self", ambition: "Organic crop cultivator", rawText: "", status: "known" },
    locationPreferences: { preferredRegion: "Visakhapatnam", workEnvironment: "outdoor", willingnessToRelocate: "no", rawText: "", status: "known" },
    trainingConstraints: { preferredMode: "hands_on", availableTime: "weekends", mobilityOrConstraints: "", rawText: "", status: "known" },
  };

  const results1 = getPersonalizedOpportunities({
    profile: completeProfile,
    assessmentProfile: completeAssessmentProfile,
    userSkills: [
      {
        skill_id: "sk-agr-01",
        original_term: "Crop Care",
        canonical_name: "Crop Care & Cultivation",
        category: "agriculture_allied",
        confirmation_status: "confirmed",
        source_type: "explicit",
        evidence: "5 years farm work",
      },
    ],
    pathway: agriPathway,
    filters: {
      locationQuery: "Visakhapatnam",
      category: "all",
      pathwayId: "pw-agri-01",
      keyword: "",
      workType: "all",
      onlyBookmarked: false,
    },
    language: "en",
  });

  testAssert(results1.length > 0, "Returned personalized opportunities for complete profile");
  testAssert(
    results1[0].category === "agriculture_traditional" || results1[0].pathway_id === "pw-agri-01",
    "Top ranked opportunity aligns with Agriculture & Allied pathway"
  );
  testAssert(
    results1[0].relevance_reason.includes("pathway") || results1[0].relevance_reason.includes("Agriculture"),
    "Top result includes personalized rationale connecting to pathway"
  );

  // ------------------------------------------------------------------
  // Test 2: User with no saved location
  // ------------------------------------------------------------------
  console.log("\n[Test 2] User with no saved location");
  const resultsNoLocation = getPersonalizedOpportunities({
    profile: { ...completeProfile, employment_preference: "" },
    assessmentProfile: {
      ...completeAssessmentProfile,
      locationPreferences: { preferredRegion: "", workEnvironment: "", willingnessToRelocate: "", rawText: "", status: "unknown" },
    },
    filters: {
      locationQuery: "",
      category: "all",
      pathwayId: "all",
      keyword: "",
      workType: "all",
      onlyBookmarked: false,
    },
    language: "en",
  });

  testAssert(resultsNoLocation.length > 0, "No location returns valid Pan-India opportunities without failing");
  testAssert(
    resultsNoLocation.some((o) => o.location.is_pan_india === true),
    "Pan-India national portals available when no location is given"
  );

  // ------------------------------------------------------------------
  // Test 3: User with incomplete profile information
  // ------------------------------------------------------------------
  console.log("\n[Test 3] Incomplete profile information");
  const resultsIncomplete = getPersonalizedOpportunities({
    profile: null,
    assessmentProfile: null,
    userSkills: [],
    pathway: null,
    filters: {
      locationQuery: "",
      category: "all",
      pathwayId: "all",
      keyword: "",
      workType: "all",
      onlyBookmarked: false,
    },
    language: "en",
  });

  testAssert(resultsIncomplete.length >= 5, "Incomplete profile returns full baseline discovery directory");
  testAssert(
    resultsIncomplete.every((o) => !!o.title && !!o.source_name && !!o.source_url),
    "All baseline items have valid titles, source names, and verified URLs"
  );

  // ------------------------------------------------------------------
  // Test 4: Searching and filtering by location, category, and keywords
  // ------------------------------------------------------------------
  console.log("\n[Test 4] Searching & filtering by location, category, and keywords");
  // Filter by Apprenticeships
  const apprenticeships = getPersonalizedOpportunities({
    filters: {
      locationQuery: "",
      category: "apprenticeships",
      pathwayId: "all",
      keyword: "",
      workType: "all",
      onlyBookmarked: false,
    },
    language: "en",
  });
  testAssert(apprenticeships.length > 0, "Found apprenticeship opportunities");
  testAssert(
    apprenticeships.every((o) => o.category === "apprenticeships"),
    "All returned items belong strictly to 'apprenticeships' category"
  );

  // Filter by Location: Hyderabad
  const hyderabadResults = getPersonalizedOpportunities({
    filters: {
      locationQuery: "Hyderabad",
      category: "all",
      pathwayId: "all",
      keyword: "",
      workType: "all",
      onlyBookmarked: false,
    },
    language: "en",
  });
  testAssert(hyderabadResults.length > 0, "Found opportunities relevant to Hyderabad");
  const hasHydCentre = hyderabadResults.some((o) => o.id === "opp-mcc-hyderabad");
  testAssert(hasHydCentre, "Hyderabad Model Career Centre included for Hyderabad search");

  // Keyword search: "Vishwakarma"
  const keywordResults = getPersonalizedOpportunities({
    filters: {
      locationQuery: "",
      category: "all",
      pathwayId: "all",
      keyword: "Vishwakarma",
      workType: "all",
      onlyBookmarked: false,
    },
    language: "en",
  });
  testAssert(keywordResults.length === 1, "Keyword 'Vishwakarma' returns PM Vishwakarma Scheme");
  testAssert(keywordResults[0].id === "opp-pm-vishwakarma", "Correct scheme ID returned for Vishwakarma search");

  // ------------------------------------------------------------------
  // Test 5: No matching results handling
  // ------------------------------------------------------------------
  console.log("\n[Test 5] No matching results handling");
  const emptyResults = getPersonalizedOpportunities({
    filters: {
      locationQuery: "NonExistentUnknownCity999",
      category: "jobs",
      pathwayId: "all",
      keyword: "QuantumNuclearRocket777",
      workType: "all",
      onlyBookmarked: false,
    },
    language: "en",
  });
  testAssert(emptyResults.length === 0, "No matching results returns empty array without error");

  // ------------------------------------------------------------------
  // Test 6: External portal links verification (real official URLs)
  // ------------------------------------------------------------------
  console.log("\n[Test 6] External portal links verification");
  const officialDomains = [
    "gov.in",
    "nic.in",
    "apssdc.in",
    "telangana.gov.in",
    "vikaspedia.in",
    "agriclinics.net",
  ];

  let allUrlsOfficial = true;
  for (const opp of VERIFIED_OPPORTUNITIES) {
    const isOfficial = officialDomains.some((dom) => opp.source_url.includes(dom));
    if (!isOfficial || !opp.source_url.startsWith("https://")) {
      allUrlsOfficial = false;
      console.error(`Invalid URL in ${opp.id}: ${opp.source_url}`);
      break;
    }
  }
  testAssert(allUrlsOfficial, "All opportunity links point strictly to authentic government/state portals");

  // ------------------------------------------------------------------
  // Test 7: Verification type and last-checked date tracking
  // ------------------------------------------------------------------
  console.log("\n[Test 7] Verification type and last-checked date tracking");
  const validVerifTypes = new Set(["verified_programme", "portal_search", "career_centre"]);
  let allMetadataValid = true;

  for (const opp of VERIFIED_OPPORTUNITIES) {
    if (!validVerifTypes.has(opp.verification_type) || !opp.last_checked || !opp.is_verified) {
      allMetadataValid = false;
      break;
    }
  }
  testAssert(allMetadataValid, "Every opportunity specifies verification type, verified status, and last checked date");

  // ------------------------------------------------------------------
  // Test 8: Error handling and resilient fallbacks
  // ------------------------------------------------------------------
  console.log("\n[Test 8] Error handling and resilient fallbacks");
  const safeResults = getPersonalizedOpportunities({
    filters: {
      locationQuery: null,
      category: "all",
      pathwayId: null,
      keyword: null,
      workType: "all",
      onlyBookmarked: false,
    },
    language: "en",
  });
  testAssert(safeResults.length > 0, "Tolerates null filter attributes safely");

  // ------------------------------------------------------------------
  // Test 9: Bilingual English and Telugu translations
  // ------------------------------------------------------------------
  console.log("\n[Test 9] Bilingual English and Telugu translation parity");
  let allBilingualFieldsPresent = true;
  for (const opp of VERIFIED_OPPORTUNITIES) {
    if (
      !opp.title ||
      !opp.title_te ||
      !opp.provider ||
      !opp.provider_te ||
      !opp.sector ||
      !opp.sector_te ||
      !opp.location_display ||
      !opp.location_display_te ||
      !opp.description ||
      !opp.description_te
    ) {
      allBilingualFieldsPresent = false;
      console.error(`Missing bilingual fields in ${opp.id}`);
      break;
    }
  }
  testAssert(allBilingualFieldsPresent, "All opportunity records possess full English and Telugu content");

  // ------------------------------------------------------------------
  // Test 10: Voice assistant natural language intent parsing (EN & TE)
  // ------------------------------------------------------------------
  console.log("\n[Test 10] Voice assistant intent parsing (English & Telugu)");

  // 10a. English: Apprenticeship request
  const voiceEnApprentice = parseVoiceOpportunityIntent("Find apprenticeships related to my selected pathway", "en");
  testAssert(voiceEnApprentice.detectedCategory === "apprenticeships", "English: Detected 'apprenticeships' category");
  testAssert(voiceEnApprentice.detectedWorkType === "apprenticeship", "English: Detected apprenticeship work type");

  // 10b. English: Training centres in Hyderabad
  const voiceEnCentres = parseVoiceOpportunityIntent("Show training centres near Hyderabad", "en");
  testAssert(voiceEnCentres.detectedCategory === "training_centres", "English: Detected 'training_centres' category");
  testAssert(voiceEnCentres.detectedLocation === "Hyderabad", "English: Detected 'Hyderabad' location");

  // 10c. English: Self-employment in agriculture
  const voiceEnSelfAgri = parseVoiceOpportunityIntent("I want self-employment options related to agriculture", "en");
  testAssert(voiceEnSelfAgri.detectedCategory === "entrepreneurship", "English: Detected 'entrepreneurship' category");
  testAssert(voiceEnSelfAgri.detectedPathwayId === "pw-agri-01", "English: Detected 'pw-agri-01' pathway");

  // 10d. English: Entry-level jobs
  const voiceEnJobs = parseVoiceOpportunityIntent("Show entry-level jobs that match my current skills", "en");
  testAssert(voiceEnJobs.detectedCategory === "jobs", "English: Detected 'jobs' category");

  // 10e. Telugu: Apprenticeship request
  const voiceTeApprentice = parseVoiceOpportunityIntent("నా ఎంపిక చేసిన రంగానికి సంబంధించిన అప్రెంటిస్‌షిప్‌లను చూపించు", "te");
  testAssert(voiceTeApprentice.detectedCategory === "apprenticeships", "Telugu: Detected 'apprenticeships' from 'అప్రెంటిస్‌షిప్‌లు'");

  // 10f. Telugu: Self-employment in agriculture
  const voiceTeAgri = parseVoiceOpportunityIntent("వ్యవసాయంలో స్వయం ఉపాధి అవకాశాలను వెతుకు", "te");
  testAssert(voiceTeAgri.detectedCategory === "entrepreneurship", "Telugu: Detected 'entrepreneurship' from 'స్వయం ఉపాధి'");
  testAssert(voiceTeAgri.detectedPathwayId === "pw-agri-01", "Telugu: Detected 'pw-agri-01' from 'వ్యవసాయంలో'");

  // ------------------------------------------------------------------
  // Test 11: Saved bookmarks persistence and user isolation
  // ------------------------------------------------------------------
  console.log("\n[Test 11] Saved bookmarks persistence & user isolation");
  const user1 = "test-user-bookmarks-1";
  const user2 = "test-user-bookmarks-2";
  const testOppId = "opp-naps-apprenticeship";

  // Initially empty for user 1
  const initialBookmarks1 = await loadUserBookmarks(user1);
  testAssert(!initialBookmarks1.has(testOppId), "User 1 initially has no saved bookmarks");

  // User 1 toggles bookmark
  const toggleRes1 = await toggleOpportunityBookmark({ userId: user1, opportunityId: testOppId });
  testAssert(toggleRes1.bookmarked === true, "User 1 successfully bookmarked opportunity");

  // Reload bookmarks for User 1
  const reloadedBookmarks1 = await loadUserBookmarks(user1);
  testAssert(reloadedBookmarks1.has(testOppId), "User 1 bookmark persists on reload");

  // Verify User 2 cannot access User 1's bookmarks (User isolation)
  const bookmarksUser2 = await loadUserBookmarks(user2);
  testAssert(!bookmarksUser2.has(testOppId), "User 2 cannot see User 1's bookmarked opportunities (User isolation)");

  // User 1 un-bookmarks
  const toggleRes2 = await toggleOpportunityBookmark({ userId: user1, opportunityId: testOppId });
  testAssert(toggleRes2.bookmarked === false, "User 1 successfully removed bookmark");
  const reloadedBookmarksAfterUnbookmark = await loadUserBookmarks(user1);
  testAssert(!reloadedBookmarksAfterUnbookmark.has(testOppId), "Bookmark removal persists");

  // Migration SQL generation
  const migrationSql = getUserSavedOpportunitiesMigrationSql();
  testAssert(migrationSql.includes("CREATE TABLE IF NOT EXISTS public.user_saved_opportunities"), "Migration SQL creates user_saved_opportunities table");
  testAssert(migrationSql.includes("ENABLE ROW LEVEL SECURITY"), "Migration SQL enforces Row Level Security");

  // ------------------------------------------------------------------
  // Test 12: Regression checks across Modules 7, 8, 9, 10, 11
  // ------------------------------------------------------------------
  console.log("\n[Test 12] Regression checks across Modules 7–11");

  // Module 7: Extract skills
  const mockAssessment = {
    userId: "test-m12-regress",
    answers: [
      { question: 1, value: "10th Class SSC" },
      { question: 2, value: "Tailoring and stitching clothes" },
      { question: 3, value: "2 years experience" },
    ],
    completed: true,
  };
  const m7 = extractSkillsFromAssessment({ userId: "test-m12-regress", assessment: mockAssessment, language: "en" });
  testAssert(m7.skills.length > 0, "Module 7: Skill mapping intact");

  // Module 8: Skill gaps
  const m8 = analyzeSkillGaps({ userId: "test-m12-regress", pathway: craftPathway, userSkills: m7.skills, language: "en" });
  testAssert(m8.summary.total_requirements > 0, "Module 8: Skill-gap analysis intact");

  // Module 9: Livelihood recommendations
  const m9 = generateLivelihoodRecommendations({
    userId: "test-m12-regress",
    pathways: DEMO_LIVELIHOOD_PATHWAYS,
    userSkills: m7.skills,
    assessment: mockAssessment,
    language: "en",
  });
  testAssert(m9.recommendations.length > 0, "Module 9: Recommendations intact");

  // Module 10: NSQF qualification alignment
  const m10 = alignQualificationsToPathway({ pathway: craftPathway, userSkills: m7.skills, language: "en" });
  testAssert(m10.length > 0, "Module 10: NSQF alignment intact");

  // Module 11: Personalized learning path
  const m11 = generatePersonalizedLearningPath({
    userId: "test-m12-regress",
    pathway: craftPathway,
    userSkills: m7.skills,
    language: "en",
  });
  testAssert(m11.steps.length >= 4, "Module 11: Learning path intact");

  console.log("\n==================================================================");
  console.log(`TEST RESULTS: ${passedCount} PASSED, 0 FAILED`);
  console.log("==================================================================");
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
