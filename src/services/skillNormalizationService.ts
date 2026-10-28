/**
 * LIFEPath AI — Skill Mapping and Normalization Service (Module 7)
 *
 * Implements rule-based extraction, canonical normalization, synonym mapping,
 * deduplication, and distinction between explicit and inferred skills.
 */

import type { Language } from "@/translations";
import type {
  CanonicalSkillDefinition,
  MappedSkillRecord,
  SkillCategory,
  SkillExtractionResult,
  SourceType,
} from "@/types/skills";
import { CANONICAL_SKILL_CATALOG, getCanonicalSkillById } from "./skillCatalog";
import type { AssessmentState } from "./assessmentService";
import type { StructuredAssessmentProfile } from "./adaptiveAssessmentService";

/**
 * Normalizes text for clean token and phrase matching
 */
export function normalizeText(text?: string | null): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Match a raw user expression against the canonical skill catalog
 */
export function matchCanonicalSkill(
  expression: string,
  _language?: Language
): CanonicalSkillDefinition | null {
  const norm = normalizeText(expression);
  if (!norm || norm.length < 2) return null;

  // Filter out vague non-skills
  const vaguePatterns = [
    /^(i don'?t know|dont know|not sure|no idea|nothing|none|no skills?|unknown)$/i,
    /^(తెలియదు|ఏమీ లేదు|గుర్తులేదు|చెప్పలేను)$/i,
    /^(i studied college|completed school|studied|college|school)$/i,
  ];
  if (vaguePatterns.some((vp) => vp.test(norm))) {
    return null;
  }

  // 1. Exact canonical name match
  for (const skill of CANONICAL_SKILL_CATALOG) {
    if (
      normalizeText(skill.canonical_name) === norm ||
      normalizeText(skill.canonical_name_te) === norm
    ) {
      return skill;
    }
  }

  // 2. Direct synonym match
  for (const skill of CANONICAL_SKILL_CATALOG) {
    for (const syn of skill.synonyms_en) {
      const synNorm = normalizeText(syn);
      if (norm === synNorm || norm.includes(synNorm)) {
        return skill;
      }
    }
    for (const syn of skill.synonyms_te) {
      const synNorm = normalizeText(syn);
      if (norm === synNorm || norm.includes(synNorm)) {
        return skill;
      }
    }
  }

  // 3. Keyword / Word boundary matching
  for (const skill of CANONICAL_SKILL_CATALOG) {
    for (const syn of skill.synonyms_en) {
      const regex = new RegExp(`\\b${normalizeText(syn)}\\b`, "i");
      if (regex.test(norm)) {
        return skill;
      }
    }
  }

  return null;
}

/**
 * Extracts and standardizes candidate skills from assessment profile data.
 * Adheres strictly to the requirement:
 * - Distinguishes `explicit` vs `inferred` skills.
 * - Deduplicates multiple mentions and synonyms.
 * - Leaves ambiguous evidence as `inferred` with `pending` confirmation status.
 */
export function extractSkillsFromAssessment(params: {
  userId: string;
  assessment?: AssessmentState | null;
  profile?: StructuredAssessmentProfile | null;
  language: Language;
}): SkillExtractionResult {
  const { userId, assessment, language } = params;
  const structured = params.profile || assessment?.profile;
  const rawAnswers = assessment?.answers;
  const answers: Array<{ question: number; value: string }> = Array.isArray(rawAnswers)
    ? rawAnswers
    : rawAnswers && typeof rawAnswers === "object"
    ? Object.entries(rawAnswers).map(([k, v]) => ({ question: Number(k) || 0, value: String(v) }))
    : [];

  const skillMap = new Map<string, MappedSkillRecord>();

  const registerCandidate = (item: {
    skillDef?: CanonicalSkillDefinition | null;
    customName?: string;
    category?: SkillCategory;
    originalTerm: string;
    evidence: string;
    sourceType: SourceType;
    confidence: number;
  }) => {
    const { skillDef, customName, category, originalTerm, evidence, sourceType, confidence } = item;

    const skillId = skillDef?.skill_id || `sk-custom-${normalizeText(customName || originalTerm).replace(/\s+/g, "-")}`;
    const canonicalName = skillDef?.canonical_name || customName || originalTerm.trim();
    const canonicalNameTe = skillDef?.canonical_name_te || canonicalName;
    const cat: SkillCategory = skillDef?.category || category || "other_occupational";
    const desc = skillDef?.description || `Identified from ${evidence}`;
    const descTe = skillDef?.description_te || desc;

    // Check if skill already registered
    const existing = skillMap.get(skillId);
    if (existing) {
      // If previous was inferred and new is explicit, upgrade to explicit
      if (existing.source_type === "inferred" && sourceType === "explicit") {
        existing.source_type = "explicit";
        existing.confidence = Math.max(existing.confidence || 0, confidence);
        existing.confirmation_status = "confirmed";
        existing.evidence = `${existing.evidence}; ${evidence}`;
      } else {
        // Append additional supporting evidence
        if (!existing.evidence.includes(evidence)) {
          existing.evidence = `${existing.evidence}; ${evidence}`;
        }
        existing.confidence = Math.max(existing.confidence || 0, confidence);
      }
      return;
    }

    const newRecord: MappedSkillRecord = {
      id: `map-${userId}-${skillId}-${Date.now()}`,
      skill_id: skillId,
      user_id: userId,
      original_term: originalTerm.trim(),
      canonical_name: canonicalName,
      canonical_name_te: canonicalNameTe,
      category: cat,
      description: desc,
      description_te: descTe,
      evidence: evidence.trim(),
      source_type: sourceType,
      confidence,
      language,
      confirmation_status: sourceType === "explicit" ? "confirmed" : "pending",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    skillMap.set(skillId, newRecord);
  };

  // -------------------------------------------------------------------------
  // 1. Process Explicit Skills from Profile & Answers
  // -------------------------------------------------------------------------
  if (structured?.skills) {
    const practicalSkills = structured.skills.practicalSkills || [];
    const technicalSkills = structured.skills.technicalSkills || [];
    const toolsOrEquipment = structured.skills.toolsOrEquipment || [];
    const allStated = [
      ...practicalSkills,
      ...technicalSkills,
      ...toolsOrEquipment,
    ];

    if (structured.skills.rawText && !allStated.length) {
      allStated.push(structured.skills.rawText);
    }

    for (const term of allStated) {
      if (!term || term.trim().length < 2) continue;
      const matched = matchCanonicalSkill(term, language);
      if (matched) {
        registerCandidate({
          skillDef: matched,
          originalTerm: term,
          evidence: `Explicitly stated in skills: "${term}"`,
          sourceType: "explicit",
          confidence: 0.95,
        });
      } else {
        // Vague check
        if (!normalizeText(term).match(/^(none|no|don'?t know|unknown)$/i)) {
          registerCandidate({
            customName: term.trim(),
            category: "trade_practical",
            originalTerm: term,
            evidence: `Directly mentioned skill: "${term}"`,
            sourceType: "explicit",
            confidence: 0.85,
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 2. Process Traditional / Informal Occupation
  // -------------------------------------------------------------------------
  if (structured?.traditionalOccupation) {
    const { occupationName, practicalKnowledge = [], rawText, practiced } = structured.traditionalOccupation;

    if (practiced !== false) {
      // Practical tasks explicitly stated under traditional occupation
      for (const task of (practicalKnowledge || [])) {
        const matched = matchCanonicalSkill(task, language);
        if (matched) {
          registerCandidate({
            skillDef: matched,
            originalTerm: task,
            evidence: `Demonstrated through traditional practice: "${task}"`,
            sourceType: "explicit",
            confidence: 0.9,
          });
        }
      }

      // Occupation background (e.g. "I help my father in farming" or "farming")
      const occText = occupationName || rawText || "";
      if (occText) {
        const matchedOcc = matchCanonicalSkill(occText, language);
        if (matchedOcc) {
          // If specific tasks were given, mark as explicit, otherwise inferred
          const isExplicit = (practicalKnowledge || []).length > 0;
          registerCandidate({
            skillDef: matchedOcc,
            originalTerm: occText,
            evidence: isExplicit
              ? `Demonstrated through family occupation: "${occText}"`
              : `Inferred from family/informal occupation background: "${occText}"`,
            sourceType: isExplicit ? "explicit" : "inferred",
            confidence: isExplicit ? 0.9 : 0.7,
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3. Process Work Experience & Activities
  // -------------------------------------------------------------------------
  if (structured?.workExperience) {
    const { roles = [], tasks = [], rawText, hasExperience } = structured.workExperience;

    if (hasExperience !== false) {
      for (const t of (tasks || [])) {
        const matched = matchCanonicalSkill(t, language);
        if (matched) {
          registerCandidate({
            skillDef: matched,
            originalTerm: t,
            evidence: `Performed in past work experience: "${t}"`,
            sourceType: "explicit",
            confidence: 0.92,
          });
        }
      }

      for (const r of (roles || [])) {
        const matched = matchCanonicalSkill(r, language);
        if (matched) {
          registerCandidate({
            skillDef: matched,
            originalTerm: r,
            evidence: `Practiced as role in work experience: "${r}"`,
            sourceType: "explicit",
            confidence: 0.88,
          });
        }
      }

      if (rawText && !(roles || []).length && !(tasks || []).length) {
        const matched = matchCanonicalSkill(rawText, language);
        if (matched) {
          registerCandidate({
            skillDef: matched,
            originalTerm: rawText,
            evidence: `Described in work experience: "${rawText}"`,
            sourceType: "explicit",
            confidence: 0.85,
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. Process Education Qualifications (Inferred foundational skills)
  // -------------------------------------------------------------------------
  if (structured?.education) {
    const eduText = `${structured.education.level} ${structured.education.fieldOrCert || ""}`.toLowerCase();

    if (/\b(b\.?com|commerce|accounts|accounting|finance|చదువు|కామర్స్)\b/i.test(eduText)) {
      const bookkeeping = getCanonicalSkillById("sk-bus-02");
      if (bookkeeping) {
        registerCandidate({
          skillDef: bookkeeping,
          originalTerm: structured.education.level,
          evidence: `Inferred from education in commerce/accounting: "${structured.education.level}"`,
          sourceType: "inferred",
          confidence: 0.75,
        });
      }
    }

    if (/\b(electrician|fitter|mechanic|welder)\b/i.test(eduText)) {
      const tradeSkill = matchCanonicalSkill(eduText, language);
      if (tradeSkill) {
        registerCandidate({
          skillDef: tradeSkill,
          originalTerm: structured.education.level,
          evidence: `Certified through vocational/ITI qualification: "${structured.education.level}"`,
          sourceType: "explicit",
          confidence: 0.95,
        });
      }
    }

    if (/\b(computer science|bca|mca|b\.?tech.*cs|it)\b/i.test(eduText)) {
      const coding = getCanonicalSkillById("sk-dig-03");
      if (coding) {
        registerCandidate({
          skillDef: coding,
          originalTerm: structured.education.level,
          evidence: `Inferred from degree in Computer Science: "${structured.education.level}"`,
          sourceType: "inferred",
          confidence: 0.75,
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. Scan direct assessment answer strings for activities
  // -------------------------------------------------------------------------
  for (const ans of answers) {
    // Education responses (question 1) are handled under section 4 as inferred qualifications
    if (ans.question === 1) continue;

    const val = ans.value;
    if (!val || val.length < 3) continue;

    // Check direct match with catalog
    const directMatch = matchCanonicalSkill(val, language);
    if (directMatch) {
      registerCandidate({
        skillDef: directMatch,
        originalTerm: val,
        evidence: `Directly described in response: "${val}"`,
        sourceType: "explicit",
        confidence: 0.9,
      });
    }

    // Check compound clauses (e.g., "I know computer literacy and python coding")
    const clauses = val.split(/\band\b|,|\/|;|\balso\b|&|\bమరియు\b/i).map((c) => c.trim()).filter((c) => c.length >= 3);
    if (clauses.length > 1) {
      for (const clause of clauses) {
        const clauseMatch = matchCanonicalSkill(clause, language);
        if (clauseMatch) {
          registerCandidate({
            skillDef: clauseMatch,
            originalTerm: clause,
            evidence: `Directly described in response: "${clause}"`,
            sourceType: "explicit",
            confidence: 0.9,
          });
        }
      }
    }

    // Mobile phone repair
    if (/\b(repair mobile|repairing phones|mobile phone repair|phone repair)\b/i.test(val)) {
      const phoneSkill = getCanonicalSkillById("sk-trd-03");
      if (phoneSkill) {
        registerCandidate({
          skillDef: phoneSkill,
          originalTerm: val,
          evidence: `Directly described in response: "${val}"`,
          sourceType: "explicit",
          confidence: 0.92,
        });
      }
    }

    // Customer communication & sales
    if (/\b(talk to customers|explain products|explaining products|customer communication)\b/i.test(val)) {
      const custSkill = getCanonicalSkillById("sk-com-01");
      if (custSkill) {
        registerCandidate({
          skillDef: custSkill,
          originalTerm: val,
          evidence: `Directly described in response: "${val}"`,
          sourceType: "explicit",
          confidence: 0.92,
        });
      }
    }

    // Data entry
    if (/\b(enter information|data entry|enter information into a computer)\b/i.test(val)) {
      const dataSkill = getCanonicalSkillById("sk-adm-01");
      if (dataSkill) {
        registerCandidate({
          skillDef: dataSkill,
          originalTerm: val,
          evidence: `Directly described in response: "${val}"`,
          sourceType: "explicit",
          confidence: 0.92,
        });
      }
    }

    // Tailoring & clothes
    if (/\b(make clothes|stitch blouses|stitching clothes|stitching blouses|tailoring)\b/i.test(val)) {
      const tailorSkill = getCanonicalSkillById("sk-crt-01");
      if (tailorSkill) {
        registerCandidate({
          skillDef: tailorSkill,
          originalTerm: val,
          evidence: `Directly described in response: "${val}"`,
          sourceType: "explicit",
          confidence: 0.92,
        });
      }
    }

    // Watering crops & irrigation
    if (/\b(watering crops|irrigation|water to fields|నీరు పెట్టడం)\b/i.test(val)) {
      const irrigSkill = getCanonicalSkillById("sk-agr-02");
      if (irrigSkill) {
        registerCandidate({
          skillDef: irrigSkill,
          originalTerm: val,
          evidence: `Directly described activity: "${val}"`,
          sourceType: "explicit",
          confidence: 0.9,
        });
      }
    }
  }

  const skillsList = Array.from(skillMap.values());
  const explicitCount = skillsList.filter((s) => s.source_type === "explicit").length;
  const inferredCount = skillsList.filter((s) => s.source_type === "inferred").length;
  const confirmedCount = skillsList.filter((s) => s.confirmation_status === "confirmed").length;
  const categories = Array.from(new Set(skillsList.map((s) => s.category)));

  return {
    skills: skillsList,
    explicitCount,
    inferredCount,
    confirmedCount,
    categories,
  };
}
