/**
 * LIFEPath AI — Skill Persistence Service (Module 7)
 *
 * Manages storage, retrieval, and confirmation status of normalized user skills.
 * Connects directly to Supabase with full Row Level Security (RLS) preservation,
 * and maintains resilient local fallback caching when offline or during schema setup.
 */

import { supabase, isSupabaseConfigured } from "@/integrations/supabase";
import type { ConfirmationStatus, MappedSkillRecord } from "@/types/skills";
import { CANONICAL_SKILL_CATALOG } from "./skillCatalog";

const LOCAL_STORAGE_PREFIX = "lifepath-user-skills-";

/**
 * Returns clean SQL migration definition for user_skills in Supabase with RLS enabled.
 */
export function getUserSkillsMigrationSql(): string {
  return `
-- ===========================================================================
-- Module 7: user_skills Table Migration with Row Level Security (RLS)
-- ===========================================================================

CREATE TABLE IF NOT EXISTS public.user_skills (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL,
  original_term TEXT NOT NULL,
  canonical_name TEXT NOT NULL,
  canonical_name_te TEXT,
  category TEXT NOT NULL,
  description TEXT,
  description_te TEXT,
  evidence TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('explicit', 'inferred', 'confirmed')),
  confidence NUMERIC(3, 2),
  language TEXT NOT NULL DEFAULT 'en',
  confirmation_status TEXT NOT NULL CHECK (confirmation_status IN ('pending', 'confirmed', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, skill_id)
);

-- Enable Row Level Security (never disabled)
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to manage their own skills
CREATE POLICY "Allow users to read their own skills" ON public.user_skills
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert their own skills" ON public.user_skills
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to update their own skills" ON public.user_skills
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to delete their own skills" ON public.user_skills
  FOR DELETE USING (auth.uid() = user_id);
`;
}

/**
 * Reads user skills from local storage fallback
 */
function getLocalSkills(userId: string): MappedSkillRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${userId}`);
    return raw ? (JSON.parse(raw) as MappedSkillRecord[]) : [];
  } catch {
    return [];
  }
}

/**
 * Writes user skills to local storage fallback
 */
function setLocalSkills(userId: string, skills: MappedSkillRecord[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${userId}`, JSON.stringify(skills));
    return true;
  } catch {
    return false;
  }
}

/**
 * Load normalized skills for a user.
 * Attempts Supabase query first; falls back gracefully if unconfigured, network down,
 * or table awaiting migration.
 */
export async function loadUserSkills(userId: string): Promise<{
  skills: MappedSkillRecord[];
  source: "supabase" | "local_fallback";
  error?: string;
}> {
  if (!userId) {
    return { skills: [], source: "local_fallback" };
  }

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from("user_skills" as any)
        .select("*")
        .eq("user_id", userId);

      if (!error && data && Array.isArray(data)) {
        const mapped: MappedSkillRecord[] = data.map((d: any) => ({
          id: d.id,
          skill_id: d.skill_id,
          user_id: d.user_id,
          original_term: d.original_term,
          canonical_name: d.canonical_name,
          canonical_name_te: d.canonical_name_te || d.canonical_name,
          category: d.category,
          description: d.description || "",
          description_te: d.description_te || "",
          evidence: d.evidence,
          source_type: d.source_type,
          confidence: d.confidence !== null ? Number(d.confidence) : null,
          language: d.language || "en",
          confirmation_status: d.confirmation_status,
          created_at: d.created_at,
          updated_at: d.updated_at,
        }));

        // Mirror to local cache for resilient offline experience
        setLocalSkills(userId, mapped);
        return { skills: mapped, source: "supabase" };
      }
    } catch {
      // Gracefully fall through to local fallback
    }
  }

  // Fallback to local authenticated storage
  const local = getLocalSkills(userId);
  return { skills: local, source: "local_fallback" };
}

/**
 * Saves or updates normalized skills for a user.
 * Prevents duplicates by matching on (user_id, skill_id).
 */
export async function saveUserSkills(
  userId: string,
  skills: MappedSkillRecord[]
): Promise<{
  ok: boolean;
  source: "supabase" | "local_fallback";
  count: number;
  error?: string;
}> {
  if (!userId) {
    return { ok: false, source: "local_fallback", count: 0, error: "Missing user ID" };
  }

  // Deduplicate by skill_id
  const dedupedMap = new Map<string, MappedSkillRecord>();
  for (const s of skills) {
    dedupedMap.set(s.skill_id, {
      ...s,
      user_id: userId,
      updated_at: new Date().toISOString(),
    });
  }
  const cleanSkills = Array.from(dedupedMap.values());

  // Always update local cache
  setLocalSkills(userId, cleanSkills);

  if (isSupabaseConfigured()) {
    try {
      const recordsToUpsert = cleanSkills.map((s) => ({
        id: s.id,
        user_id: s.user_id,
        skill_id: s.skill_id,
        original_term: s.original_term,
        canonical_name: s.canonical_name,
        canonical_name_te: s.canonical_name_te,
        category: s.category,
        description: s.description,
        description_te: s.description_te,
        evidence: s.evidence,
        source_type: s.source_type,
        confidence: s.confidence,
        language: s.language,
        confirmation_status: s.confirmation_status,
        updated_at: s.updated_at,
      }));

      const { error } = await supabase
        .from("user_skills" as any)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .upsert(recordsToUpsert as any, { onConflict: "user_id,skill_id" });

      if (!error) {
        return { ok: true, source: "supabase", count: cleanSkills.length };
      }
    } catch {
      // Gracefully fall back to local store
    }
  }

  return { ok: true, source: "local_fallback", count: cleanSkills.length };
}

/**
 * Updates confirmation status of an individual skill (Confirm or Reject)
 */
export async function updateSkillConfirmation(
  userId: string,
  skillId: string,
  status: ConfirmationStatus
): Promise<{
  ok: boolean;
  source: "supabase" | "local_fallback";
  updatedSkill?: MappedSkillRecord;
  error?: string;
}> {
  const current = getLocalSkills(userId);
  const target = current.find((s) => s.skill_id === skillId);
  if (!target) {
    return { ok: false, source: "local_fallback", error: "Skill not found in user profile" };
  }

  target.confirmation_status = status;
  if (status === "confirmed" && target.source_type === "inferred") {
    target.source_type = "confirmed";
  }
  target.updated_at = new Date().toISOString();

  const saveRes = await saveUserSkills(userId, current);
  return {
    ok: saveRes.ok,
    source: saveRes.source,
    updatedSkill: target,
  };
}

/**
 * Sync canonical catalog definitions into Supabase skill_catalog table if empty
 */
export async function syncCatalogWithSupabase(): Promise<{
  ok: boolean;
  count: number;
  message: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      count: 0,
      message: "Supabase connection is not configured.",
    };
  }

  try {
    const { count, error } = await supabase
      .from("skill_catalog" as any)
      .select("*", { count: "exact", head: true });

    if (error) {
      return { ok: false, count: 0, message: `Query error: ${error.message}` };
    }

    if ((count ?? 0) === 0) {
      // Seed canonical skills into skill_catalog
      const rows = CANONICAL_SKILL_CATALOG.map((s) => ({
        skill_name: s.canonical_name,
        skill_category: s.category,
        description: s.description,
      }));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: insertErr } = await supabase.from("skill_catalog" as any).insert(rows as any);
      if (!insertErr) {
        return { ok: true, count: rows.length, message: `Seeded ${rows.length} canonical skills into skill_catalog.` };
      }
    }

    return { ok: true, count: count ?? 0, message: `Catalog is active with ${count ?? 0} skills.` };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, count: 0, message: `Network error: ${msg}` };
  }
}
