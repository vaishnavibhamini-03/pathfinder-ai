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

const tables = ["nsqf_qualifications", "skill_catalog", "qualification_skills"];

for (const t of tables) {
  console.log(`\n==================================================`);
  console.log(`DISCOVERING COLUMNS FOR: ${t}`);
  console.log(`==================================================`);
  const { data, error } = await supabase.from(t).select("___non_existent_col___");
  if (error) {
    console.log("Error message:", error.message);
    console.log("Error details:", error.details);
    console.log("Error hint:", error.hint);
  } else {
    console.log("Data:", data);
  }
}
