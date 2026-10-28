import { createClient } from "@supabase/supabase-js";
import fs from "fs";

const envText = fs.readFileSync(".env", "utf-8");
const env = {};
for (const line of envText.split("\n")) {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    env[match[1]] = (match[2] || "").trim();
  }
}

const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
const supabase = createClient(url, key);

async function findExistingColumns(table, candidates) {
  const existing = [];
  for (const col of candidates) {
    const { error } = await supabase.from(table).select(col).limit(0);
    if (!error) {
      existing.push(col);
    }
  }
  return existing;
}

const qualCandidates = [
  "id",
  "qualification_id",
  "nsqf_id",
  "qualification_code",
  "code",
  "qualification_title",
  "title",
  "name",
  "sector",
  "job_role",
  "role",
  "nsqf_level",
  "level",
  "duration_hours",
  "duration",
  "awarding_body",
  "awarding_organization",
  "body",
  "qualification_status",
  "status",
  "validity_end_date",
  "validity",
  "valid_until",
  "official_source_url",
  "source_url",
  "url",
  "review_notes",
  "notes",
  "description",
  "created_at",
  "updated_at",
  "is_active",
  "active",
];

const skillCandidates = [
  "id",
  "skill_id",
  "skill_name",
  "name",
  "title",
  "skill_category",
  "category",
  "sector",
  "description",
  "canonical_name",
  "created_at",
  "updated_at",
  "is_active",
];

const mapCandidates = [
  "id",
  "qualification_id",
  "skill_id",
  "qualification_code",
  "skill_name",
  "skill_type",
  "requirement_type",
  "is_mandatory",
  "review_notes",
  "notes",
  "weight",
  "importance",
  "created_at",
  "updated_at",
];

console.log("Testing columns on nsqf_qualifications...");
const qualCols = await findExistingColumns("nsqf_qualifications", qualCandidates);
console.log("nsqf_qualifications columns found:", qualCols);

console.log("\nTesting columns on skill_catalog...");
const skillCols = await findExistingColumns("skill_catalog", skillCandidates);
console.log("skill_catalog columns found:", skillCols);

console.log("\nTesting columns on qualification_skills...");
const mapCols = await findExistingColumns("qualification_skills", mapCandidates);
console.log("qualification_skills columns found:", mapCols);
