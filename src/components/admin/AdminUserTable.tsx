/**
 * LIFEPath AI — Privacy-Restricted User Overview Table (Module 13)
 *
 * Displays a strictly sanitized administrative user activity list:
 * - Internal pseudonymized user identifier
 * - Registration date
 * - Assessment progress status
 * - Learning-path progress summary
 *
 * MANDATORY PRIVACY SAFEGUARD:
 * OSL/PII protection: NEVER displays passwords, hashes, tokens, raw audio,
 * or full conversational transcripts.
 */

import { Users, Shield, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { Card } from "@/components/Card";
import { useLanguage } from "@/context/LanguageContext";
import type { PrivacyProtectedUserRecord } from "@/types/admin";
import { cn } from "@/lib/utils";

interface AdminUserTableProps {
  users: PrivacyProtectedUserRecord[];
}

export function AdminUserTable({ users }: AdminUserTableProps) {
  const { t, language } = useLanguage();
  const isTe = language === "te";

  return (
    <Card className="rounded-xl border border-border p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-4">
        <div>
          <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
            <Users className="size-4 text-primary" />
            <span>{t("admin.users.title")}</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t("admin.users.subtitle")}
          </p>
        </div>

        {/* Privacy Notice Pill */}
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-800 dark:text-emerald-300">
          <Shield className="size-3.5" aria-hidden="true" />
          <span>{t("admin.users.privacyNotice")}</span>
        </div>
      </div>

      {users.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
              <tr>
                <th scope="col" className="p-3">{t("admin.users.colId")}</th>
                <th scope="col" className="p-3">{t("admin.users.colRegistered")}</th>
                <th scope="col" className="p-3">{t("admin.users.colRole")}</th>
                <th scope="col" className="p-3">{t("admin.users.colAssessment")}</th>
                <th scope="col" className="p-3">{t("admin.users.colLearningProgress")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u, idx) => (
                <tr key={idx} className="hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono text-foreground font-medium">
                    {u.user_id}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {u.registered_at}
                  </td>
                  <td className="p-3">
                    <span className="inline-flex rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300 border border-blue-500/20">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3">
                    {u.assessment_status === "completed" ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="size-3.5" />
                        <span>{t("assessment.status.completed")}</span>
                      </span>
                    ) : u.assessment_status === "in_progress" ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                        <Clock className="size-3.5" />
                        <span>{t("assessment.status.inProgress")}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-muted-foreground font-medium">
                        <AlertCircle className="size-3.5" />
                        <span>{t("assessment.status.notStarted")}</span>
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${u.learning_progress_percentage}%` }}
                        />
                      </div>
                      <span className="font-semibold text-foreground">
                        {u.learning_progress_percentage}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-8 text-center text-xs text-muted-foreground">
          {t("admin.users.empty")}
        </div>
      )}
    </Card>
  );
}
