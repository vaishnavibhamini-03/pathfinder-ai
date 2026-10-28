#!/usr/bin/env node

/**
 * Supabase Connection Test Script for LIFEPath AI
 * ---------------------------------------------------------------------------
 * Safely tests the connection to your Supabase project without printing secrets.
 *
 * Usage:
 *   node scripts/test-supabase.mjs
 *   or: npm run test:supabase
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

// Simple, safe .env loader (without external dependencies)
function loadEnv() {
  const envFiles = [".env.local", ".env"];
  const parsed = {};

  for (const file of envFiles) {
    const fullPath = path.join(projectRoot, file);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, "utf-8");
      const lines = content.split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eqIdx = trimmed.indexOf("=");
        if (eqIdx > 0) {
          const key = trimmed.slice(0, eqIdx).trim();
          let val = trimmed.slice(eqIdx + 1).trim();
          if (
            (val.startsWith('"') && val.endsWith('"')) ||
            (val.startsWith("'") && val.endsWith("'"))
          ) {
            val = val.slice(1, -1);
          }
          if (!(key in parsed)) {
            parsed[key] = val;
          }
        }
      }
    }
  }
  return parsed;
}

function normalizeUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.origin;
  } catch {
    return url.replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
  }
}

function maskString(str) {
  if (!str || str.length <= 8) return "***";
  return `${str.slice(0, 4)}...${str.slice(-4)}`;
}

function maskUrl(urlStr) {
  try {
    const parsed = new URL(urlStr);
    const hostParts = parsed.hostname.split(".");
    if (hostParts.length >= 3) {
      const ref = hostParts[0];
      const maskedRef = ref.length > 4 ? `${ref.slice(0, 4)}***` : "***";
      return `${parsed.protocol}//${maskedRef}.${hostParts.slice(1).join(".")}`;
    }
    return `${parsed.protocol}//${parsed.hostname}`;
  } catch {
    return "***";
  }
}

async function run() {
  console.log("==================================================");
  console.log(" LIFEPath AI - Supabase Connection Diagnostics");
  console.log("==================================================\n");

  const env = loadEnv();
  const rawUrl = (env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const supabaseUrl = normalizeUrl(rawUrl);
  const supabaseKey = (
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ""
  ).trim();

  if (!rawUrl || !supabaseKey) {
    console.log("❌ Status: UNCONFIGURED");
    console.log("   VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY is missing.");
    console.log("\n   Action required:");
    console.log("   1. Create a `.env` file in the project root based on `.env.example`.");
    console.log("   2. Add your Project URL and Publishable Key from your Supabase Dashboard:");
    console.log("      VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co");
    console.log("      VITE_SUPABASE_PUBLISHABLE_KEY=<your-publishable-or-anon-key>");
    console.log("   3. Run `npm run test:supabase` again.\n");
    process.exitCode = 1;
    return;
  }

  if (rawUrl.includes("your-project-id") || supabaseKey.includes("your-supabase")) {
    console.log("⚠️  Status: PLACEHOLDER VALUES DETECTED");
    console.log("   Your .env contains placeholder values from .env.example.");
    console.log("   Replace them with your actual Supabase project credentials.\n");
    process.exitCode = 1;
    return;
  }

  if (rawUrl.includes("/rest/v1")) {
    console.log("ℹ️  Note: VITE_SUPABASE_URL had '/rest/v1' path attached.");
    console.log("   Auto-normalized to project root URL for @supabase/supabase-js.");
  }

  console.log(`📡 Connecting to Supabase at: ${maskUrl(supabaseUrl)}`);
  console.log(`🔑 Publishable Key: ${maskString(supabaseKey)}`);
  console.log("🔍 Querying table 'nsqf_qualifications'...\n");

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });

  try {
    const { data, error, count, status } = await supabase
      .from("nsqf_qualifications")
      .select("*", { count: "exact" })
      .limit(1);

    if (error) {
      const msg = error.message.toLowerCase();
      const code = error.code || "";

      if (
        code === "42501" ||
        msg.includes("permission denied") ||
        msg.includes("row-level security") ||
        msg.includes("violates row-level security")
      ) {
        console.log("⚠️  Status: CONNECTED (Row Level Security Active)");
        console.log("   Successfully reached the Supabase project!");
        console.log("   However, the query to 'nsqf_qualifications' was denied by RLS policies.");
        console.log(`   Postgres code: ${code}`);
        console.log(`   Message: ${error.message}\n`);
        console.log("   Note: Row Level Security is working as designed.");
        console.log("   To allow read access, add an appropriate SELECT policy on 'nsqf_qualifications':");
        console.log("     CREATE POLICY \"Allow read access to qualifications\" ON nsqf_qualifications");
        console.log("     FOR SELECT USING (true);");
        console.log("   (Do NOT disable Row Level Security.)\n");
        process.exitCode = 0;
        return;
      }

      if (
        code === "PGRST204" ||
        code === "PGRST200" ||
        code === "PGRST205" ||
        code === "42P01" ||
        msg.includes("relation") ||
        msg.includes("does not exist") ||
        msg.includes("could not find the")
      ) {
        console.log("❌ Status: TABLE NOT FOUND");
        console.log("   Connected to Supabase, but the 'nsqf_qualifications' table was not found.");
        console.log(`   Message: ${error.message}\n`);
        process.exitCode = 1;
        return;
      }

      if (status === 401 || msg.includes("api key") || msg.includes("jwt")) {
        console.log("❌ Status: AUTHENTICATION FAILED (401)");
        console.log("   The Publishable/Anon Key was rejected by the Supabase project.");
        console.log("   Verify that the key matches the Anon key in Project Settings -> API.\n");
        process.exitCode = 1;
        return;
      }

      console.log(`❌ Status: QUERY FAILED (${code || status || "error"})`);
      console.log(`   Message: ${error.message}\n`);
      process.exitCode = 1;
      return;
    }

    const rows = data || [];
    console.log("✅ Status: SUCCESSFULLY CONNECTED");
    console.log(`   Table 'nsqf_qualifications' reached successfully (HTTP ${status}).`);
    console.log(`   Rows returned: ${rows.length}`);
    console.log(`   Total row count in table: ${count !== null ? count : "unknown"}`);

    if (rows.length === 0 && (count === 0 || count === null)) {
      console.log("\n   ℹ️  Notice: The query returned 0 rows.");
      console.log("   If you have records in 'nsqf_qualifications' but RLS has no SELECT policy,");
      console.log("   PostgreSQL filters all rows by default. When ready, ensure a SELECT policy exists:");
      console.log("     CREATE POLICY \"Allow read access to qualifications\" ON nsqf_qualifications");
      console.log("     FOR SELECT USING (true);");
    } else if (rows.length > 0) {
      console.log("\n   Sample record preview:");
      const sample = { ...rows[0] };
      console.log(JSON.stringify(sample, null, 2));
    }

    console.log("\n==================================================");
    console.log(" Connection verification complete!");
    console.log("==================================================\n");
    process.exitCode = 0;
  } catch (err) {
    console.log("❌ Status: NETWORK ERROR");
    console.log(`   Failed to connect to Supabase: ${err.message}\n`);
    process.exitCode = 1;
  }
}

run();
