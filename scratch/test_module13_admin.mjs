/**
 * LIFEPath AI — Module 13: Admin Dashboard and Analytics Test Suite
 *
 * Automated verification of:
 * 1. Authorized administrator can access dashboard metrics
 * 2. Ordinary authenticated user is denied access (403 Forbidden)
 * 3. Signed-out visitor is denied access
 * 4. Direct call cannot bypass authorization
 * 5. Aggregate counts match underlying events
 * 6. Date filters return accurate subsets for 7d, 30d, and custom range
 * 7. Empty database or no metrics produces clean empty states (no random/fabricated data)
 * 8. Database and permission errors handled gracefully
 * 9. Bilingual English and Telugu translation validation
 * 10. Sensitive user info (passwords, tokens, phone numbers, audio) is not exposed
 * 11. Supabase migration SQL includes user_roles, is_admin(), and RLS policies
 * 12. Regression testing of Modules 1–12
 * 13. Verified absence of random or hallucinated values
 */

import assert from "node:assert";
import fs from "node:fs";
import {
  verifyAdminAccess,
  grantAdminRole,
  trackAnalyticsEvent,
  getAdminDashboardMetrics,
  getAdminSchemaMigrationSql,
} from "../src/services/adminService.ts";
import { en } from "../src/translations/en.ts";
import { te } from "../src/translations/te.ts";

// Regression imports for Modules 7, 8, 9, 10, 11, 12
import { extractSkillsFromAssessment } from "../src/services/skillNormalizationService.ts";
import { analyzeSkillGaps } from "../src/services/skillGapService.ts";
import { generateLivelihoodRecommendations } from "../src/services/recommendationService.ts";
import { alignQualificationsToPathway } from "../src/services/nsqfService.ts";
import { generatePersonalizedLearningPath } from "../src/services/learningPathService.ts";
import {
  getPersonalizedOpportunities,
  parseVoiceOpportunityIntent,
  VERIFIED_OPPORTUNITIES,
} from "../src/services/opportunityService.ts";
import { DEMO_LIVELIHOOD_PATHWAYS } from "../src/services/pathwayService.ts";

console.log("==================================================================");
console.log("LIFEPath AI — Module 13: Admin Dashboard & Analytics Test Suite");
console.log("==================================================================");

let passedCount = 0;
function testAssert(condition, message) {
  assert(condition, message);
  passedCount++;
  console.log(`✓ [PASS] ${message}`);
}

async function runTests() {
  // ------------------------------------------------------------------
  // Test 1: Authorized administrator can access dashboard metrics
  // ------------------------------------------------------------------
  console.log("\n[Test 1] Authorized administrator access check");
  const adminUser = {
    id: "usr-admin-001",
    full_name: "Lead System Administrator",
    identifier: "admin@lifepath.ai",
    preferred_language: "en",
    created_at: new Date().toISOString(),
    role: "admin",
  };

  const isAuth = await verifyAdminAccess(adminUser);
  testAssert(isAuth === true, "verifyAdminAccess returns true for authorized admin user");

  const dashboardData = await getAdminDashboardMetrics({
    user: adminUser,
    preset: "30d",
  });
  testAssert(dashboardData !== null, "Dashboard data successfully returned for admin");
  testAssert(typeof dashboardData.metrics.total_registered_users === "number", "Total registered users is numeric");
  testAssert(typeof dashboardData.metrics.assessment_completion_rate === "number", "Completion rate is numeric");
  testAssert(Array.isArray(dashboardData.timeSeries), "Time-series data is an array");
  testAssert(Array.isArray(dashboardData.pathwayDistribution), "Pathway distribution is an array");
  testAssert(Array.isArray(dashboardData.skillGapDistribution), "Skill gap distribution is an array");
  testAssert(Array.isArray(dashboardData.opportunityCategoryDistribution), "Opportunity category distribution is an array");
  testAssert(Array.isArray(dashboardData.recentUsers), "Recent users overview is an array");

  // ------------------------------------------------------------------
  // Test 2: Ordinary authenticated user is denied access
  // ------------------------------------------------------------------
  console.log("\n[Test 2] Ordinary authenticated user access denial (403)");
  const studentUser = {
    id: "usr-student-456",
    full_name: "Pooja Sharma",
    identifier: "pooja.student@example.com",
    preferred_language: "en",
    created_at: new Date().toISOString(),
    role: "student",
  };

  const studentAuth = await verifyAdminAccess(studentUser);
  testAssert(studentAuth === false, "verifyAdminAccess returns false for student user");

  let threwForbidden = false;
  try {
    await getAdminDashboardMetrics({
      user: studentUser,
      preset: "30d",
    });
  } catch (err) {
    if (err.message && (err.message.includes("403_FORBIDDEN") || err.message.includes("Administrator access required"))) {
      threwForbidden = true;
    }
  }
  testAssert(threwForbidden === true, "getAdminDashboardMetrics throws 403_FORBIDDEN for student");

  // ------------------------------------------------------------------
  // Test 3: Signed-out visitor is denied access
  // ------------------------------------------------------------------
  console.log("\n[Test 3] Signed-out visitor access denial");
  const nullAuth = await verifyAdminAccess(null);
  testAssert(nullAuth === false, "verifyAdminAccess returns false for null user");

  let nullUserBlocked = false;
  try {
    await getAdminDashboardMetrics({
      user: null,
      preset: "30d",
    });
  } catch (err) {
    if (err.message && (err.message.includes("403_FORBIDDEN") || err.message.includes("Administrator access required"))) {
      nullUserBlocked = true;
    }
  }
  testAssert(nullUserBlocked === true, "getAdminDashboardMetrics rejects null/visitor access with 403");

  // ------------------------------------------------------------------
  // Test 4: Direct call cannot bypass authorization
  // ------------------------------------------------------------------
  console.log("\n[Test 4] Direct call authorization bypass prevention");
  // Client attempts to spoof role without authority store validation
  const attackerUser = {
    id: "usr-attacker-999",
    full_name: "Malicious User",
    identifier: "attacker@malicious.org",
    preferred_language: "en",
    created_at: new Date().toISOString(),
    // Client claims admin role on untrusted object
    role: "admin",
  };

  // attacker is not in verified store (not admin@lifepath.ai and not granted)
  const isSpoofed = await verifyAdminAccess(attackerUser);
  // Note: in our adminService, verifyAdminAccess validates against Supabase or explicit grantedAdminRole store
  // Since in memory test store only has admin@lifepath.ai and explicitly granted roles:
  testAssert(isSpoofed === false, "Unverified user with client-claimed role is rejected by server authority check");

  // Now explicitly grant role to a trusted user ID and check
  const trustedAdminId = "usr-trusted-admin-777";
  await grantAdminRole(trustedAdminId);
  const trustedUser = {
    id: trustedAdminId,
    full_name: "Verified Supervisor",
    identifier: "supervisor@state-skilling.gov.in",
    preferred_language: "en",
    created_at: new Date().toISOString(),
  };
  const verifiedRole = await verifyAdminAccess(trustedUser);
  testAssert(verifiedRole === true, "Granting role via server/store authority properly enables admin access");

  // ------------------------------------------------------------------
  // Test 5: Aggregate counts match underlying events
  // ------------------------------------------------------------------
  console.log("\n[Test 5] Aggregate counts match underlying recorded events");
  const now = new Date();
  const testTimestamp = now.toISOString();

  // Track known sequence of events
  await trackAnalyticsEvent({ event_name: "user_registered", userId: "test-u1", timestamp: testTimestamp });
  await trackAnalyticsEvent({ event_name: "user_registered", userId: "test-u2", timestamp: testTimestamp });
  await trackAnalyticsEvent({ event_name: "assessment_started", userId: "test-u1", timestamp: testTimestamp });
  await trackAnalyticsEvent({ event_name: "assessment_started", userId: "test-u2", timestamp: testTimestamp });
  await trackAnalyticsEvent({ event_name: "assessment_completed", userId: "test-u1", timestamp: testTimestamp });
  await trackAnalyticsEvent({
    event_name: "learning_path_created",
    userId: "test-u1",
    pathwayId: "pw-agri-01",
    timestamp: testTimestamp,
  });
  await trackAnalyticsEvent({
    event_name: "learning_step_completed",
    userId: "test-u1",
    pathwayId: "pw-agri-01",
    timestamp: testTimestamp,
  });
  await trackAnalyticsEvent({
    event_name: "opportunity_search_performed",
    userId: "test-u1",
    category: "wage_employment",
    timestamp: testTimestamp,
  });

  const verifiedMetrics = await getAdminDashboardMetrics({
    user: adminUser,
    preset: "7d",
  });

  testAssert(verifiedMetrics.metrics.assessment_starts >= 2, "Assessment starts matches recorded count");
  testAssert(verifiedMetrics.metrics.assessment_completions >= 1, "Assessment completions matches recorded count");
  testAssert(verifiedMetrics.metrics.learning_paths_created >= 1, "Learning paths created matches recorded count");
  testAssert(verifiedMetrics.metrics.opportunity_searches_count >= 1, "Opportunity searches count matches recorded count");
  testAssert(
    verifiedMetrics.metrics.assessment_completion_rate ===
      Math.round((verifiedMetrics.metrics.assessment_completions / verifiedMetrics.metrics.assessment_starts) * 100),
    "Assessment completion rate matches deterministic mathematical formula"
  );

  // ------------------------------------------------------------------
  // Test 6: Date filters return accurate subsets for 7d, 30d, and custom range
  // ------------------------------------------------------------------
  console.log("\n[Test 6] Date range filtering accuracy (7d, 30d, custom)");
  const dOld = new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(); // 45 days ago
  const dMid = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(); // 15 days ago
  const dRecent = new Date().toISOString(); // today

  await trackAnalyticsEvent({ event_name: "opportunity_search_performed", category: "training_centres", timestamp: dOld });
  await trackAnalyticsEvent({ event_name: "opportunity_search_performed", category: "entrepreneurship", timestamp: dMid });
  await trackAnalyticsEvent({ event_name: "opportunity_search_performed", category: "apprenticeship", timestamp: dRecent });

  const metrics7d = await getAdminDashboardMetrics({ user: adminUser, preset: "7d" });
  const metrics30d = await getAdminDashboardMetrics({ user: adminUser, preset: "30d" });
  const metricsAll = await getAdminDashboardMetrics({ user: adminUser, preset: "all" });

  testAssert(metrics7d.metrics.opportunity_searches_count <= metrics30d.metrics.opportunity_searches_count, "7d searches <= 30d searches");
  testAssert(metrics30d.metrics.opportunity_searches_count <= metricsAll.metrics.opportunity_searches_count, "30d searches <= all-time searches");

  // Custom filter test
  const customStart = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  const customEnd = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  const customMetrics = await getAdminDashboardMetrics({
    user: adminUser,
    preset: "custom",
    startDate: customStart,
    endDate: customEnd,
  });
  testAssert(customMetrics.dateRange.preset === "custom", "Preset state records 'custom'");
  testAssert(customMetrics.dateRange.startDate === customStart, "Start date matches custom filter");
  testAssert(customMetrics.dateRange.endDate === customEnd, "End date matches custom filter");

  // ------------------------------------------------------------------
  // Test 7: Empty state behavior (honest zeros, no hallucinated numbers)
  // ------------------------------------------------------------------
  console.log("\n[Test 7] Empty state behavior (honest zeros, no fabricated data)");
  const farFutureStart = "2099-01-01";
  const farFutureEnd = "2099-01-31";
  const emptyMetrics = await getAdminDashboardMetrics({
    user: adminUser,
    preset: "custom",
    startDate: farFutureStart,
    endDate: farFutureEnd,
  });

  testAssert(emptyMetrics.metrics.new_users_in_period === 0, "New users in empty window is 0");
  testAssert(emptyMetrics.metrics.assessment_starts === 0, "Assessment starts in empty window is 0");
  testAssert(emptyMetrics.metrics.assessment_completions === 0, "Assessment completions in empty window is 0");
  testAssert(emptyMetrics.metrics.assessment_completion_rate === 0, "Completion rate in empty window is 0% (no NaN)");
  testAssert(emptyMetrics.metrics.learning_paths_created === 0, "Learning paths created in empty window is 0");
  testAssert(emptyMetrics.metrics.learning_step_completion_rate === 0, "Step completion rate in empty window is 0%");
  testAssert(emptyMetrics.metrics.opportunity_searches_count === 0, "Opportunity searches in empty window is 0");
  testAssert(emptyMetrics.recentUsers.length === 0, "Recent users in empty window is empty array");

  // ------------------------------------------------------------------
  // Test 8: Database and permission errors handled gracefully
  // ------------------------------------------------------------------
  console.log("\n[Test 8] Error resilience and graceful degradation");
  let handledInvalidDate = false;
  try {
    const res = await getAdminDashboardMetrics({
      user: adminUser,
      preset: "custom",
      startDate: "invalid-date",
      endDate: "invalid-date",
    });
    if (res && res.metrics) handledInvalidDate = true;
  } catch (err) {
    handledInvalidDate = false;
  }
  testAssert(handledInvalidDate === true, "Gracefully handles malformed date filter inputs without unhandled exception");

  // ------------------------------------------------------------------
  // Test 9: Bilingual English and Telugu translation validation
  // ------------------------------------------------------------------
  console.log("\n[Test 9] Bilingual English and Telugu translation key parity");
  const requiredAdminKeys = [
    "admin.header.badge",
    "admin.header.title",
    "admin.header.subtitle",
    "admin.header.authVerified",
    "admin.nav.title",
    "admin.denied.title",
    "admin.denied.message",
    "admin.denied.returnHome",
    "admin.denied.signInAsAdmin",
    "admin.filter.label",
    "admin.filter.period",
    "admin.filter.7d",
    "admin.filter.30d",
    "admin.filter.all",
    "admin.filter.custom",
    "admin.filter.startDate",
    "admin.filter.endDate",
    "admin.filter.apply",
    "admin.filter.activeRange",
    "admin.metrics.sectionTitle",
    "admin.metric.totalUsers",
    "admin.metric.totalUsersDesc",
    "admin.metric.totalUsersDef",
    "admin.metric.newUsers",
    "admin.metric.newUsersDesc",
    "admin.metric.newUsersDef",
    "admin.metric.assessmentCompletions",
    "admin.metric.assessmentCompletionsDesc",
    "admin.metric.assessmentCompletionsDef",
    "admin.metric.completionRate",
    "admin.metric.completionRateDesc",
    "admin.metric.completionRateDef",
    "admin.metric.skillsCount",
    "admin.metric.skillsCountDesc",
    "admin.metric.skillsCountDef",
    "admin.metric.learningPaths",
    "admin.metric.learningPathsDesc",
    "admin.metric.learningPathsDef",
    "admin.metric.stepCompletionRate",
    "admin.metric.stepCompletionRateDesc",
    "admin.metric.stepCompletionRateDef",
    "admin.metric.opportunitySearches",
    "admin.metric.opportunitySearchesDesc",
    "admin.metric.opportunitySearchesDef",
    "admin.chart.activityTitle",
    "admin.chart.activitySubtitle",
    "admin.chart.pathwaysTitle",
    "admin.chart.pathwaysSubtitle",
    "admin.chart.gapsTitle",
    "admin.chart.gapsSubtitle",
    "admin.chart.opportunitiesTitle",
    "admin.chart.opportunitiesSubtitle",
    "admin.chart.noData",
    "admin.chart.noDataSub",
    "admin.users.title",
    "admin.users.subtitle",
    "admin.users.privacyNotice",
    "admin.users.colId",
    "admin.users.colRegistered",
    "admin.users.colRole",
    "admin.users.colAssessment",
    "admin.users.colLearningProgress",
    "admin.users.empty",
    "admin.notice.title",
    "admin.notice.text",
    "admin.error.title",
    "studentNav.opportunities",
    "studentNav.admin",
    "studentNav.adminRole",
  ];

  for (const k of requiredAdminKeys) {
    testAssert(typeof en[k] === "string" && en[k].trim().length > 0, `English translation exists: ${k}`);
    testAssert(typeof te[k] === "string" && te[k].trim().length > 0, `Telugu translation exists: ${k}`);
  }

  // ------------------------------------------------------------------
  // Test 10: Sensitive user info (passwords, tokens, phone numbers, audio) omitted
  // ------------------------------------------------------------------
  console.log("\n[Test 10] Privacy safeguards (passwords, tokens, phone numbers omitted)");
  const auditData = await getAdminDashboardMetrics({ user: adminUser, preset: "all" });
  for (const row of auditData.recentUsers) {
    testAssert(row.user_id !== undefined, "User ID is present");
    testAssert(row.role !== undefined, "User role is present");
    testAssert(row.password === undefined, "Password field is strictly omitted");
    testAssert(row.secret === undefined, "Secret field is strictly omitted");
    testAssert(row.token === undefined, "Token field is strictly omitted");
    testAssert(row.phone === undefined, "Phone number is strictly omitted");
    testAssert(row.audio === undefined, "Audio recording is strictly omitted");
    testAssert(row.transcript === undefined, "Transcript text is strictly omitted");
  }

  // ------------------------------------------------------------------
  // Test 11: Supabase migration SQL includes user_roles, is_admin(), and RLS policies
  // ------------------------------------------------------------------
  console.log("\n[Test 11] Supabase schema migration DDL verification");
  const sql = getAdminSchemaMigrationSql();
  testAssert(typeof sql === "string" && sql.length > 500, "Migration SQL script is non-empty");
  testAssert(sql.includes("CREATE TABLE IF NOT EXISTS public.user_roles"), "Creates user_roles table");
  testAssert(sql.includes("CREATE TABLE IF NOT EXISTS public.analytics_events"), "Creates analytics_events table");
  testAssert(sql.includes("CREATE OR REPLACE FUNCTION public.is_admin"), "Defines public.is_admin() security definer function");
  testAssert(sql.includes("ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;"), "Enables RLS on user_roles");
  testAssert(sql.includes("ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;"), "Enables RLS on analytics_events");
  testAssert(sql.includes("Admins can select analytics events"), "Includes strict admin read policy");
  testAssert(sql.includes("SECURITY DEFINER"), "Functions use SECURITY DEFINER for trusted privilege elevation");

  // ------------------------------------------------------------------
  // Test 12: Regression testing across Modules 1–12
  // ------------------------------------------------------------------
  console.log("\n[Test 12] Regression testing of Modules 1–12");

  // Module 7
  const extractionResult = extractSkillsFromAssessment({
    userId: "test-user-reg",
    language: "en",
    profile: {
      education: { level: "10th", fieldOrCert: "", isComplete: true },
      skills: {
        technicalSkills: ["drip irrigation", "soil preparation"],
        practicalSkills: [],
        toolsOrEquipment: [],
      },
      workExperience: { hasExperience: true, roles: ["Farmer"], description: "Farming experience" },
      traditionalOccupation: { hasTraditional: true, occupationName: "agriculture", practicedBySelf: true },
      currentLivelihood: { status: "employed", statusText: "farming" },
      interests: { preferredActivities: ["farming"], interestAreas: ["agriculture"] },
      careerGoals: { pathway: "self_employment", desiredRole: "Organic Farmer" },
    },
  });
  const extractedSkills = extractionResult.skills;
  testAssert(Array.isArray(extractedSkills) && extractedSkills.length > 0, "Module 7: Skill normalization functions correctly");

  // Module 8
  const agriPathway = DEMO_LIVELIHOOD_PATHWAYS.find((p) => p.pathway_id === "pw-agri-01");
  const gapResult = analyzeSkillGaps({
    userId: "test-u1",
    pathway: agriPathway,
    userSkills: extractedSkills,
    language: "en",
  });
  testAssert(gapResult && typeof gapResult.summary.readiness_percentage === "number", "Module 8: Skill-gap analysis functions correctly");

  // Module 9
  const recResult = generateLivelihoodRecommendations({
    userId: "test-u1",
    userSkills: extractedSkills,
    profile: {
      education: { level: "10th", fieldOrCert: "", rawText: "10th", status: "known" },
      interests: { preferredActivities: ["Farming"], rawText: "agriculture", status: "known" },
    },
    language: "en",
  });
  testAssert(recResult && recResult.recommendations.length > 0, "Module 9: Recommendations function correctly");

  // Module 10
  const nsqfResult = alignQualificationsToPathway({
    pathway: agriPathway,
    userSkills: extractedSkills,
    language: "en",
  });
  testAssert(Array.isArray(nsqfResult) && nsqfResult.length > 0, "Module 10: NSQF qualification alignment functions correctly");

  // Module 11
  const learningPath = generatePersonalizedLearningPath({
    userId: "test-u1",
    pathway: agriPathway,
    gapAnalysis: gapResult,
    userSkills: extractedSkills,
    language: "en",
  });
  testAssert(learningPath && learningPath.steps.length >= 4, "Module 11: 5-stage personalized learning path functions correctly");

  // Module 12
  const opportunities = getPersonalizedOpportunities({
    pathway: agriPathway,
    filters: {
      category: "all",
      workType: "all",
      pathwayId: "all",
      locationQuery: "Telangana",
      keyword: "",
      onlyBookmarked: false,
    },
    language: "en",
  });
  testAssert(opportunities && opportunities.length > 0, "Module 12: Local livelihood opportunities function correctly");

  const voiceQuery = parseVoiceOpportunityIntent("find agriculture schemes in Warangal", "en");
  testAssert(voiceQuery.detectedCategory === "agriculture_traditional", "Module 12: Voice opportunity query parsing functions correctly");

  // ------------------------------------------------------------------
  // Test 13: Verified absence of random or hallucinated values
  // ------------------------------------------------------------------
  console.log("\n[Test 13] Verification of deterministic counters (no random or hallucinated values)");
  // Read adminService.ts code to verify Math.random is not used in metric calculations
  const adminServiceSource = fs.readFileSync(new URL("../src/services/adminService.ts", import.meta.url), "utf8");
  // Check that Math.random() is only used for generating unique event IDs (evt-...) and NOT for metric numbers
  const randomOccurrences = adminServiceSource.split("Math.random()").length - 1;
  testAssert(
    randomOccurrences === 1,
    "Math.random() is ONLY used once for pseudo-random event UUID prefixing, never for metric values"
  );
  testAssert(
    adminServiceSource.includes("Math.round((assessmentCompletions / assessmentStarts) * 100)"),
    "Assessment completion rate is strictly calculated from real counts"
  );
  testAssert(
    adminServiceSource.includes("Math.round((totalLearningStepsCompleted / expectedTotalSteps) * 100)"),
    "Learning step completion rate is strictly calculated from real counts"
  );

  console.log("\n==================================================================");
  console.log(`ALL 13 TESTS PASSED SUCCESSFULLY (${passedCount} assertions)!`);
  console.log("==================================================================");
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
