/**
 * Automated Verification Suite for LIFEPath AI — Module 10: NSQF Qualification Alignment
 *
 * Verifies all 11 required test scenarios:
 * 1. Pathway with matching qualifications returns relevant NSQF records.
 * 2. Verified parameters (code, level, awarding body, duration, source URL) populate correctly when available.
 * 3. Unconfirmed codes/levels are not fabricated (e.g., NIELIT records).
 * 4. Expired records are flagged with verification_status: "expired".
 * 5. Skills alignment categorizes user skills into demonstrated, needs confirmation, partially demonstrated, and not demonstrated.
 * 6. Skill coverage percentage is calculated accurately from mandatory requirements.
 * 7. Certification advisory clearly explains this is an informational profile comparison, not official certification.
 * 8. Empty state handled cleanly when no qualifications match a pathway.
 * 9. Database fallback functions when Supabase tables are empty.
 * 10. Bilingual English and Telugu labels and descriptions work across all qualifications.
 * 11. Regression check that Modules 7, 8, and 9 continue to function with zero regressions.
 */

import {
  NSQF_REFERENCE_CATALOG,
  loadNsqfQualifications,
  alignSkillsToQualification,
  alignQualificationsToPathway,
  getNsqfRegistrySearchUrl,
} from "../src/services/nsqfService.ts";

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
console.log("LIFEPath AI — Module 10: NSQF Qualification Alignment Test Suite");
console.log("==================================================================");

async function runTests() {
  // ------------------------------------------------------------------
  // Test 1: Pathway with matching qualifications returns relevant NSQF records
  // ------------------------------------------------------------------
  console.log("\n[Test 1] Pathway matching with relevant NSQF qualifications");
  const agriPathway = getPathwayById("pw-agri-01");
  assert(!!agriPathway, "Found pw-agri-01 pathway in pathway service");

  const agriResults = alignQualificationsToPathway({
    pathway: agriPathway,
    userSkills: [],
    language: "en",
  });

  assert(agriResults.length >= 5, `Agri pathway matches at least 5 qualifications (got ${agriResults.length})`);
  const titles = agriResults.map((r) => r.qualification.qualification_title);
  assert(titles.includes("Paddy Cultivator"), "Agri pathway matches Paddy Cultivator");
  assert(titles.includes("Organic Grower"), "Agri pathway matches Organic Grower");

  const tradePathway = getPathwayById("pw-trd-01");
  assert(!!tradePathway, "Found pw-trd-01 pathway in pathway service");

  const tradeResults = alignQualificationsToPathway({
    pathway: tradePathway,
    userSkills: [],
    language: "en",
  });
  const tradeTitles = tradeResults.map((r) => r.qualification.qualification_title);
  assert(tradeTitles.includes("Assistant Electrician"), "Trade pathway matches Assistant Electrician");

  const craftPathway = getPathwayById("pw-crt-01");
  assert(!!craftPathway, "Found pw-crt-01 pathway in pathway service");

  const craftResults = alignQualificationsToPathway({
    pathway: craftPathway,
    userSkills: [],
    language: "en",
  });
  const craftTitles = craftResults.map((r) => r.qualification.qualification_title);
  assert(craftTitles.includes("Self Employed Tailor"), "Craft pathway matches Self Employed Tailor");

  // ------------------------------------------------------------------
  // Test 2: Verified parameters populate correctly when available
  // ------------------------------------------------------------------
  console.log("\n[Test 2] Verified official parameters populated correctly");
  const paddyQual = NSQF_REFERENCE_CATALOG.find((q) => q.qualification_code === "AGR/Q0101");
  assert(!!paddyQual, "Found Paddy Cultivator in catalog");
  assert(paddyQual.qualification_code === "AGR/Q0101", "Paddy qualification code is AGR/Q0101");
  assert(paddyQual.nsqf_level === 3, "Paddy NSQF level is 3");
  assert(paddyQual.duration_hours === 270, "Paddy duration is 270 hours");
  assert(
    paddyQual.awarding_body === "Agriculture Skill Council of India (ASCI)",
    "Paddy awarding body is Agriculture Skill Council of India (ASCI)"
  );
  assert(
    paddyQual.official_source_url === "https://asci-india.com/standards-qp-nos.php",
    "Paddy official source URL is present"
  );

  const tailorQual = NSQF_REFERENCE_CATALOG.find((q) => q.qualification_code === "AMH/Q1947");
  assert(!!tailorQual, "Found Self Employed Tailor in catalog");
  assert(tailorQual.nsqf_level === 3, "Tailor NSQF level is 3");
  assert(tailorQual.duration_hours === 270, "Tailor duration is 270 hours");
  assert(
    tailorQual.awarding_body === "Apparel Made-Ups & Home Furnishing Sector Skill Council (AMHSSC)",
    "Tailor awarding body is AMHSSC"
  );

  // ------------------------------------------------------------------
  // Test 3: Unconfirmed codes/levels are not fabricated (e.g. NIELIT)
  // ------------------------------------------------------------------
  console.log("\n[Test 3] Unconfirmed codes and levels are not fabricated");
  const nielitDataEntry = NSQF_REFERENCE_CATALOG.find((q) =>
    q.qualification_title.includes("Certified Data Entry and Office Assistant")
  );
  assert(!!nielitDataEntry, "Found NIELIT Data Entry course in catalog");
  assert(nielitDataEntry.qualification_code === undefined, "NIELIT Data Entry does NOT fabricate a QP code");
  assert(nielitDataEntry.nsqf_level === undefined, "NIELIT Data Entry does NOT fabricate an NSQF level");
  assert(
    nielitDataEntry.review_notes.includes("Code and level unconfirmed"),
    "NIELIT course contains honest review notes about unconfirmed parameters"
  );

  const nielitCCC = NSQF_REFERENCE_CATALOG.find((q) =>
    q.qualification_title.includes("Course on Computer Concepts")
  );
  assert(!!nielitCCC, "Found NIELIT CCC course in catalog");
  assert(nielitCCC.qualification_code === undefined, "NIELIT CCC does NOT fabricate a QP code");
  assert(nielitCCC.nsqf_level === undefined, "NIELIT CCC does NOT fabricate an NSQF level");

  // ------------------------------------------------------------------
  // Test 4: Expired records are flagged with verification_status: 'expired'
  // ------------------------------------------------------------------
  console.log("\n[Test 4] Expired records are explicitly flagged");
  assert(nielitDataEntry.verification_status === "expired", "NIELIT Data Entry course has verification_status: 'expired'");
  assert(nielitDataEntry.validity_end_date === "2025-08-25", "NIELIT Data Entry course records past validity end date (2025-08-25)");

  assert(nielitCCC.verification_status === "expired", "NIELIT CCC course has verification_status: 'expired'");
  assert(nielitCCC.validity_end_date === "2026-08-31", "NIELIT CCC course records past validity end date (2026-08-31)");

  // ------------------------------------------------------------------
  // Test 5: Skills alignment categorizes user skills correctly
  // ------------------------------------------------------------------
  console.log("\n[Test 5] Skills alignment categorizes skills into demonstrated, needs_confirmation, gaps");
  const testUserSkills = [
    {
      skill_id: "sk-agr-01",
      canonical_name: "Basic crop cultivation",
      canonical_name_te: "పంట సాగు",
      category: "Agriculture & Allied Livelihoods",
      proficiency_level: "intermediate",
      source_type: "explicit",
      confirmation_status: "confirmed",
      evidence: "User stated 5 years paddy farming",
    },
    {
      skill_id: "sk-agr-03",
      canonical_name: "Seed selection and planting",
      canonical_name_te: "విత్తనాల ఎంపిక",
      category: "Agriculture & Allied Livelihoods",
      proficiency_level: "beginner",
      source_type: "inferred",
      confirmation_status: "unconfirmed",
      evidence: "Inferred from agricultural background",
    },
  ];

  const paddyAlignment = alignSkillsToQualification({
    qualification: paddyQual,
    userSkills: testUserSkills,
    language: "en",
  });

  assert(paddyAlignment.demonstrated.length > 0, "Demonstrated skills list contains confirmed skills");
  assert(
    paddyAlignment.demonstrated.some((d) => d.skill_name === "Basic crop cultivation"),
    "Basic crop cultivation is categorized as demonstrated"
  );

  assert(paddyAlignment.needsConfirmation.length > 0, "Needs confirmation list contains unconfirmed skills");
  assert(
    paddyAlignment.needsConfirmation.some((c) => c.skill_name === "Seed selection"),
    "Seed selection is categorized as needs_confirmation because confirmation_status is unconfirmed"
  );

  assert(paddyAlignment.notDemonstrated.length > 0, "Missing required skills are listed under notDemonstrated");
  assert(
    paddyAlignment.notDemonstrated.some((g) => g.skill_name === "Irrigation"),
    "Irrigation is categorized as notDemonstrated (skill gap)"
  );

  assert(paddyAlignment.optionalSkills.length > 0, "Optional skills are separated into optionalSkills");

  // ------------------------------------------------------------------
  // Test 6: Skill coverage percentage is calculated accurately from mandatory requirements
  // ------------------------------------------------------------------
  console.log("\n[Test 6] Skill coverage percentage calculated accurately from mandatory requirements");
  // Paddy Cultivator has 5 required skills: Basic crop cultivation, Seed selection, Soil preparation, Sowing and planting, Irrigation.
  // User has confirmed sk-agr-01 (Basic crop cultivation, Soil preparation both map to sk-agr-01).
  // Required count = 5. Demonstrated count = 2 (Basic crop cultivation + Soil preparation).
  // Expected coverage = (2 / 5) * 100 = 40%.
  assert(paddyAlignment.isReliable === true, "Coverage calculation is reliable (requiredCount > 0)");
  assert(
    paddyAlignment.coveragePercentage === 40,
    `Calculated 40% coverage for 2/5 demonstrated required skills (got ${paddyAlignment.coveragePercentage}%)`
  );

  // ------------------------------------------------------------------
  // Test 7: Certification advisory clearly explains informational profile comparison
  // ------------------------------------------------------------------
  console.log("\n[Test 7] Certification and informational disclaimer notice");
  const alignedAgri = alignQualificationsToPathway({
    pathway: agriPathway,
    userSkills: testUserSkills,
    language: "en",
  });

  const firstResult = alignedAgri[0];
  assert(
    !!firstResult.certification_advisory,
    "Result contains certification_advisory"
  );
  assert(
    firstResult.certification_advisory.includes("informational profile comparison") &&
      firstResult.certification_advisory.includes("does not certify competence"),
    "Advisory explains this is an informational profile comparison, not official certification"
  );

  const firstResultTe = alignQualificationsToPathway({
    pathway: agriPathway,
    userSkills: testUserSkills,
    language: "te",
  })[0];
  assert(
    firstResultTe.certification_advisory_te.includes("సమాచార మార్గదర్శకత్వం కొరకు మాత్రమే"),
    "Telugu advisory correctly informs learner"
  );

  // ------------------------------------------------------------------
  // Test 8: Empty state handled cleanly when no qualifications match a pathway
  // ------------------------------------------------------------------
  console.log("\n[Test 8] Empty state handling for unmatched or custom pathway");
  const unmatchedPathway = {
    pathway_id: "pw-custom-unknown",
    title: "Quantum Computing Specialist",
    title_te: "క్వాంటం కంప్యూటింగ్",
    sector: "Space & Quantum Physics",
    sector_te: "అంతరిక్ష భౌతిక శాస్త్రం",
    description: "Theoretical physics and quantum circuits.",
    description_te: "క్వాంటం సర్క్యూట్లు",
    work_type: "wage",
    typical_activities: ["Quantum error correction"],
    typical_activities_te: ["క్వాంటం పరిశోధన"],
    entry_barrier: "high",
    potential_income_range: "high",
    rural_applicability: "low",
    required_skills: [],
    optional_skills: [],
  };

  const emptyResults = alignQualificationsToPathway({
    pathway: unmatchedPathway,
    userSkills: testUserSkills,
    language: "en",
  });
  assert(Array.isArray(emptyResults), "Returned an array for unmatched pathway");
  assert(emptyResults.length === 0, "Returned 0 results without errors for unmatched pathway");

  // Registry search URL helper generates valid link
  const registryUrl = getNsqfRegistrySearchUrl("Paddy Cultivator");
  assert(
    registryUrl.includes("https://www.nqr.gov.in/qualifications-search?search_keyword=Paddy%20Cultivator"),
    "NQR search URL correctly generated with encoded query"
  );

  // ------------------------------------------------------------------
  // Test 9: Database fallback functions when Supabase tables are empty
  // ------------------------------------------------------------------
  console.log("\n[Test 9] Database fallback to verified catalog when table has 0 rows");
  const loadedQuals = await loadNsqfQualifications();
  assert(Array.isArray(loadedQuals), "loadNsqfQualifications returned an array");
  assert(loadedQuals.length >= 8, `Fallback loaded at least 8 qualifications (got ${loadedQuals.length})`);
  assert(
    loadedQuals.some((q) => q.qualification_code === "AGR/Q0101"),
    "Fallback includes verified Paddy Cultivator record"
  );

  // ------------------------------------------------------------------
  // Test 10: Bilingual English and Telugu labels and descriptions
  // ------------------------------------------------------------------
  console.log("\n[Test 10] Bilingual English and Telugu coverage across all qualifications");
  for (const q of NSQF_REFERENCE_CATALOG) {
    assert(!!q.qualification_title && q.qualification_title.length > 0, `English title present for ${q.id}`);
    assert(!!q.qualification_title_te && q.qualification_title_te.length > 0, `Telugu title present for ${q.id}`);
    assert(!!q.sector && q.sector.length > 0, `English sector present for ${q.id}`);
    assert(!!q.sector_te && q.sector_te.length > 0, `Telugu sector present for ${q.id}`);
    assert(!!q.qualification_status_te && q.qualification_status_te.length > 0, `Telugu status present for ${q.id}`);
  }

  // ------------------------------------------------------------------
  // Test 11: Regression check that Modules 7, 8, and 9 continue to function
  // ------------------------------------------------------------------
  console.log("\n[Test 11] Zero regressions across Modules 7, 8, and 9");

  // Module 7: Extract skills from assessment
  const mockAssessment = {
    userId: "test-user-m10",
    answers: {
      "1": "10th Class SSC completed",
      "2": "I know how to stitch clothes and basic sewing machine repair",
      "3": "Worked at local tailor shop for 2 years",
      "4": "Garment making, tailoring and fashion design",
      "5": "Handicrafts, indoor creative work",
      "6": "Self employment, starting my own boutique",
      "7": "Good demand for alteration and blouse stitching in my town",
      "8": "No physical limitations",
    },
    completedAt: new Date().toISOString(),
    isComplete: true,
  };

  const m7Result = extractSkillsFromAssessment({
    userId: "test-user-m10",
    assessment: mockAssessment,
    language: "en",
  });

  assert(m7Result.skills.length > 0, `Module 7 extracted ${m7Result.skills.length} skills`);
  const hasTailoring = m7Result.skills.some((s) => s.skill_id === "sk-crt-01" || s.canonical_name.includes("Tailoring"));
  assert(hasTailoring, "Module 7 successfully identified tailoring skill");

  // Confirm the skill for Module 8 & 9
  const confirmedUserSkills = m7Result.skills.map((s) => ({
    ...s,
    confirmation_status: "confirmed",
  }));

  // Module 8: Skill-gap analysis
  const m8Result = analyzeSkillGaps({
    userId: "test-user-m10",
    pathway: craftPathway,
    userSkills: confirmedUserSkills,
    language: "en",
  });

  assert(m8Result.summary.readiness_percentage > 0, `Module 8 computed readiness: ${m8Result.summary.readiness_percentage}%`);
  assert(Array.isArray(m8Result.items), "Module 8 returned skill gap items array");

  // Module 9: Livelihood recommendations
  const allPathways = getLivelihoodPathways();
  const m9Result = generateLivelihoodRecommendations({
    userId: "test-user-m10",
    userSkills: confirmedUserSkills,
    pathways: allPathways,
    assessment: mockAssessment,
    language: "en",
  });

  assert(m9Result.recommendations.length > 0, `Module 9 produced ${m9Result.recommendations.length} recommendations`);
  const topRec = m9Result.recommendations[0];
  assert(topRec.pathway.pathway_id === "pw-crt-01", `Top recommendation is Garment Making (got ${topRec.pathway.pathway_id})`);
  assert(topRec.suitability === "explore_now", `Top recommendation suitability is 'explore_now' (got ${topRec.suitability})`);

  // Module 10 integration with Module 9 recommendation
  const alignedNsqf = alignQualificationsToPathway({
    pathway: topRec.pathway,
    userSkills: confirmedUserSkills,
    language: "en",
  });

  assert(alignedNsqf.length > 0, `Module 10 found NSQF qualifications for top pathway (got ${alignedNsqf.length})`);
  const tailorNsqf = alignedNsqf.find((r) => r.qualification.qualification_code === "AMH/Q1947");
  assert(!!tailorNsqf, "Found Self Employed Tailor (AMH/Q1947) qualification for craft pathway");
  assert(tailorNsqf.required_coverage_percentage > 0, `Tailor qualification has positive skill coverage (${tailorNsqf.required_coverage_percentage}%)`);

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
