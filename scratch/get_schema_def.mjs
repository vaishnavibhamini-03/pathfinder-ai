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

async function getOpenApiSpec() {
  const res = await fetch(`${url}/rest/v1/`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  });

  const spec = await res.json();
  const tables = ["nsqf_qualifications", "skill_catalog", "qualification_skills"];
  
  for (const t of tables) {
    console.log(`\n==================================================`);
    console.log(`TABLE: ${t}`);
    console.log(`==================================================`);
    const def = spec.definitions?.[t];
    if (!def) {
      console.log("No definition found in OpenAPI spec for", t);
      continue;
    }
    console.log("Description:", def.description);
    console.log("Required fields:", def.required);
    console.log("Properties (Columns):");
    for (const [col, prop] of Object.entries(def.properties || {})) {
      console.log(`  - ${col}: type=${prop.type}, format=${prop.format || "none"}, description=${prop.description || "none"}`);
    }
  }
}

await getOpenApiSpec();
