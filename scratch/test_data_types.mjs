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

async function testFilterTypes() {
  console.log("--- Testing ID type on nsqf_qualifications ---");
  // Test integer vs uuid
  const intRes = await supabase.from("nsqf_qualifications").select("id").eq("id", 1).limit(0);
  console.log("eq('id', 1) error:", intRes.error ? intRes.error.message : "NO ERROR (integer/numeric compatible)");

  const uuidRes = await supabase.from("nsqf_qualifications").select("id").eq("id", "00000000-0000-0000-0000-000000000000").limit(0);
  console.log("eq('id', uuid) error:", uuidRes.error ? uuidRes.error.message : "NO ERROR (uuid compatible)");

  console.log("\n--- Testing ID type on skill_catalog ---");
  const skillInt = await supabase.from("skill_catalog").select("id").eq("id", 1).limit(0);
  console.log("eq('id', 1) error:", skillInt.error ? skillInt.error.message : "NO ERROR (integer/numeric compatible)");

  const skillUuid = await supabase.from("skill_catalog").select("id").eq("id", "00000000-0000-0000-0000-000000000000").limit(0);
  console.log("eq('id', uuid) error:", skillUuid.error ? skillUuid.error.message : "NO ERROR (uuid compatible)");

  console.log("\n--- Testing types on qualification_skills ---");
  const qIdInt = await supabase.from("qualification_skills").select("*").eq("qualification_id", 1).limit(0);
  console.log("eq('qualification_id', 1) error:", qIdInt.error ? qIdInt.error.message : "NO ERROR (integer compatible)");

  const qIdUuid = await supabase.from("qualification_skills").select("*").eq("qualification_id", "00000000-0000-0000-0000-000000000000").limit(0);
  console.log("eq('qualification_id', uuid) error:", qIdUuid.error ? qIdUuid.error.message : "NO ERROR (uuid compatible)");
}

await testFilterTypes();
