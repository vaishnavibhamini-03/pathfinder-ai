/// <reference types="vite/client" />
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

/**
 * Supabase Client Configuration for LIFEPath AI
 * ---------------------------------------------------------------------------
 * Uses standard Vite environment variables:
 *   - VITE_SUPABASE_URL
 *   - VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY as fallback)
 *
 * Safe initialization:
 * Automatically normalizes project URL (stripping accidental /rest/v1 or trailing slashes).
 * If environment variables are missing, a safe dummy client is provided so
 * frontend imports and builds do not fail. Calls will report unconfigured
 * status through diagnostic helpers.
 */

function normalizeSupabaseUrl(rawUrl: string): string {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    return parsed.origin;
  } catch {
    return rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
  }
}

const getEnvVar = (key: string): string | undefined => {
  if (typeof import.meta !== "undefined" && import.meta.env && key in import.meta.env) {
    return (import.meta.env as Record<string, string | undefined>)[key];
  }
  if (typeof process !== "undefined" && process.env && key in process.env) {
    return process.env[key];
  }
  return undefined;
};

const rawUrl = getEnvVar("VITE_SUPABASE_URL")?.trim() ?? "";
const envUrl = normalizeSupabaseUrl(rawUrl);
const envKey = (
  getEnvVar("VITE_SUPABASE_PUBLISHABLE_KEY") ??
  getEnvVar("VITE_SUPABASE_ANON_KEY")
)?.trim() ?? "";

export const isSupabaseConfigured = (): boolean => {
  if (!envUrl || !envKey) return false;
  if (
    envUrl.includes("your-project-id") ||
    envUrl.includes("placeholder") ||
    envKey.includes("your-supabase") ||
    envKey.includes("placeholder")
  ) {
    return false;
  }
  try {
    const parsed = new URL(envUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const activeUrl = isSupabaseConfigured() ? envUrl : "https://placeholder.supabase.co";
const activeKey = isSupabaseConfigured() ? envKey : "placeholder-key";

export const supabase = createClient<Database>(activeUrl, activeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export type SupabaseConnectionStatus =
  | "connected"
  | "unconfigured"
  | "rls_restricted"
  | "table_missing"
  | "auth_error"
  | "network_error"
  | "error";

export interface SupabaseConnectionTestResult {
  ok: boolean;
  status: SupabaseConnectionStatus;
  message: string;
  hint?: string | undefined;
  code?: string | undefined;
  rowCount?: number | undefined;
  totalCount?: number | undefined;
  sample?: unknown;
  details?: unknown;
}

/**
 * Diagnostic function to test connection to Supabase and query nsqf_qualifications.
 * Handles missing environment variables, RLS restrictions, table absence,
 * and auth failures clearly.
 */
export async function testSupabaseConnection(): Promise<SupabaseConnectionTestResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      status: "unconfigured",
      message:
        "Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY) are not configured or are set to placeholder values.",
      hint: "Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file and restart the development server.",
    };
  }

  try {
    const { data, error, count, status } = await supabase
      .from("nsqf_qualifications")
      .select("*", { count: "exact" })
      .limit(1);

    if (error) {
      const msg = error.message.toLowerCase();
      const code = error.code ?? "";

      // Check for Row Level Security restriction
      if (
        code === "42501" ||
        msg.includes("permission denied") ||
        msg.includes("row-level security") ||
        msg.includes("violates row-level security")
      ) {
        return {
          ok: false,
          status: "rls_restricted",
          code,
          message:
            "Connected to the Supabase project, but query to 'nsqf_qualifications' was denied by Row Level Security (RLS).",
          hint: "Row Level Security is enabled on 'nsqf_qualifications' with no matching policy. Please create a SELECT policy for anon/authenticated roles in your Supabase dashboard or SQL editor (do not disable RLS).",
          details: error.message,
        };
      }

      // Check for missing table
      if (
        code === "PGRST204" ||
        code === "PGRST200" ||
        code === "PGRST205" ||
        code === "42P01" ||
        msg.includes("relation") ||
        msg.includes("does not exist") ||
        msg.includes("could not find the")
      ) {
        return {
          ok: false,
          status: "table_missing",
          code,
          message:
            "Connected to the Supabase project, but the 'nsqf_qualifications' table was not found in the public schema.",
          hint: "Verify that the table 'nsqf_qualifications' is created in the public schema.",
          details: error.message,
        };
      }

      // Check for authentication / API key failure
      if (status === 401 || msg.includes("api key") || msg.includes("jwt")) {
        return {
          ok: false,
          status: "auth_error",
          code,
          message:
            "Authentication failed with Supabase. The publishable key may be invalid or expired.",
          hint: "Check VITE_SUPABASE_PUBLISHABLE_KEY in your .env file against your Supabase Project Settings -> API.",
          details: error.message,
        };
      }

      return {
        ok: false,
        status: "error",
        code,
        message: `Database query failed: ${error.message}`,
        details: error,
      };
    }

    // Success response
    const rows = data ?? [];
    return {
      ok: true,
      status: "connected",
      message: `Successfully connected to Supabase project and queried 'nsqf_qualifications'. Returned ${rows.length} row(s) (total count: ${count ?? rows.length}).`,
      rowCount: rows.length,
      totalCount: count ?? rows.length,
      sample: rows[0] ?? null,
      hint:
        rows.length === 0 && (count === 0 || count === null)
          ? "The table exists and was queried successfully, but returned 0 rows. Note: If RLS is enabled without a SELECT policy, Postgres may return 0 rows until an appropriate read policy is configured."
          : undefined,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      status: "network_error",
      message: `Network error connecting to Supabase: ${errorMsg}`,
      hint: "Check that your VITE_SUPABASE_URL is correct and that your network allows outbound connections to Supabase.",
      details: err,
    };
  }
}
