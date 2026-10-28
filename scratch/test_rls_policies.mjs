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

async function checkPermissions() {
  const tables = ["nsqf_qualifications", "skill_catalog", "qualification_skills"];
  for (const t of tables) {
    console.log(`\n--- Permissions on ${t} ---`);
    // 1. SELECT test
    const sel = await supabase.from(t).select("*").limit(1);
    console.log("SELECT:", sel.error ? `Error: ${sel.error.message}` : "Allowed (200 OK)");

    // 2. INSERT test with rollback or dummy test that fails RLS
    // Try inserting an empty object or dummy row to test if RLS blocks or allows
    const ins = await supabase.from(t).insert({}).select();
    if (ins.error) {
      console.log("INSERT:", `Blocked / Error (${ins.error.code}): ${ins.error.message}`);
    } else {
      console.log("INSERT: Allowed!");
      // Clean up if actually inserted
      if (ins.data?.[0]?.id) {
        await supabase.from(t).delete().eq("id", ins.data[0].id);
      }
    }
  }
}

await checkPermissions();
