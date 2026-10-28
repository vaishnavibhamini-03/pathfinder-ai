import { supabase, isSupabaseConfigured, testSupabaseConnection } from "@/integrations/supabase";
import type { SupabaseConnectionTestResult, NsqfQualificationRow } from "@/integrations/supabase";

/**
 * Qualification Service
 * ---------------------------------------------------------------------------
 * Handles interaction with national qualification tables (nsqf_qualifications,
 * skills, pathways) in Supabase.
 *
 * Current Phase: Integration setup and diagnostics.
 * Existing Modules 1-6 continue using their existing localStorage persistence.
 */

export type { SupabaseConnectionTestResult, NsqfQualificationRow };

export async function testQualificationConnection(): Promise<SupabaseConnectionTestResult> {
  return testSupabaseConnection();
}

export async function fetchQualifications(limit = 10): Promise<{
  ok: boolean;
  data: NsqfQualificationRow[];
  error?: string | undefined;
}> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      data: [],
      error: "Supabase is not configured yet. Add credentials to .env file.",
    };
  }

  try {
    const { data, error } = await supabase
      .from("nsqf_qualifications")
      .select("*")
      .limit(limit);

    if (error) {
      return {
        ok: false,
        data: [],
        error: error.message,
      };
    }

    return {
      ok: true,
      data: data ?? [],
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      data: [],
      error: `Network error: ${message}`,
    };
  }
}
