import { createClient } from "@supabase/supabase-js";
import fs from "fs";

// Load .env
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

async function inspectTable(tableName) {
  try {
    const { data, error, status, statusText } = await supabase
      .from(tableName)
      .select("*")
      .limit(1);

    return { tableName, status, statusText, error, sample: data?.[0] };
  } catch (err) {
    return { tableName, err: err.message };
  }
}

const tablesToCheck = [
  "nsqf_qualifications",
  "skill_catalog",
  "qualification_skills",
  "skills",
  "pathways",
  "user_skills",
  "user_skill_gaps",
  "user_recommendations",
];

console.log("Checking tables on:", url);
for (const table of tablesToCheck) {
  const res = await inspectTable(table);
  console.log(`\n--- Table: ${table} ---`);
  console.log("Status:", res.status, res.statusText);
  if (res.error) {
    console.log("Error:", res.error.message, "| Code:", res.error.code, "| Details:", res.error.details, "| Hint:", res.error.hint);
  } else {
    console.log("Success! Columns:", Object.keys(res.sample || {}));
    console.log("Sample row:", res.sample);
  }
}
