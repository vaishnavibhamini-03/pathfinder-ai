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

const res = await fetch(`${url}/rest/v1/`, {
  headers: {
    apikey: key,
    Authorization: `Bearer ${key}`,
  },
});

const spec = await res.json();
console.log("Spec keys:", Object.keys(spec));
console.log("Paths count:", Object.keys(spec.paths || {}).length);
console.log("Paths sample:", Object.keys(spec.paths || {}).slice(0, 15));
if (spec.components) {
  console.log("Components schemas:", Object.keys(spec.components.schemas || {}));
}
if (spec.definitions) {
  console.log("Definitions keys:", Object.keys(spec.definitions || {}).slice(0, 15));
}
