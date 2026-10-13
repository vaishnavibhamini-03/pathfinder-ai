import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Bot, CheckCircle2, LogOut, Mic, RotateCcw, Send } from "lucide-react";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getAssessment, restartAssessment, saveAssessment, type AssessmentState } from "@/services/assessmentService";
import { sendAssessmentResponse } from "@/services/aiService";
import type { TranslationKey } from "@/translations";

/**
 * Mock guided conversation. Questions are stored as translation keys and answers as raw text,
 * so switching language re-renders the whole conversation without losing any state.
 * No AI, speech or network calls happen here.
 */
const QUESTIONS: { key: TranslationKey; quick?: TranslationKey[] }[] = [
  { key: "assessment.q1" },
  { key: "assessment.q2" },
  { key: "assessment.q3" },
  { key: "assessment.q4" },
  { key: "assessment.q5" },
  { key: "assessment.q6", quick: ["profile.employment.self", "profile.employment.wage", "profile.employment.both", "profile.employment.undecided"] },
  { key: "assessment.q7" },
  { key: "assessment.q8", quick: ["assessment.opt.none", "assessment.opt.preferNot"] },
];
const TOTAL = QUESTIONS.length;

function AssistantBubble({ children, label }: { children: string; label: string }) {
  return (
    <li className="flex items-end gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden="true"><Bot className="size-5" /></span>
      <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-muted px-4 py-3 text-[15px] leading-relaxed text-foreground"><span className="sr-only">{label}: </span>{children}</div>
    </li>
  );
}

function UserBubble({ children, label }: { children: string; label: string }) {
  return (
    <li className="flex justify-end">
      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-[15px] leading-relaxed text-primary-foreground"><span className="sr-only">{label}: </span>{children}</div>
    </li>
  );
}

export function AssessmentPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [state, setState] = useState<AssessmentState | null>(null);
  const [resumed, setResumed] = useState(false);
  const [draft, setDraft] = useState("");
  const [micNotice, setMicNotice] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!user) return;
    const saved = getAssessment(user.id);
    setState(saved);
    setResumed(!saved.completed && saved.answers.length > 0);
  }, [user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [state?.answers.length, state?.completed]);

  if (!user || !state) return null;
  const userId = user.id;
  const current = state.currentQuestion;
  const percent = Math.round((state.answers.length / TOTAL) * 100);

  async function answer(value: string) {
    const text = value.trim();
    if (!text || !state || state.completed) return;
    await sendAssessmentResponse({ id: "local", answers: state.answers }, { question: current + 1, value: text });
    const answers = [...state.answers, { question: current + 1, value: text }];
    const completed = answers.length >= TOTAL;
    const next: AssessmentState = { currentQuestion: completed ? current : current + 1, answers, completed, updatedAt: new Date().toISOString() };
    setState(next);
    saveAssessment(userId, next);
    setDraft("");
    setMicNotice(false);
    inputRef.current?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void answer(draft);
  }

  function saveAndExit() {
    if (state) saveAssessment(userId, { ...state, updatedAt: new Date().toISOString() });
    void navigate({ to: "/dashboard" });
  }

  function doRestart() {
    setState(restartAssessment(userId));
    setResumed(false);
    setConfirmRestart(false);
    setDraft("");
  }

  const quick = !state.completed ? QUESTIONS[current]?.quick : undefined;

  return (
    <div className="mx-auto flex max-w-3xl flex-col px-4 py-6 sm:px-7 sm:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">{t("assessment.title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("assessment.assistant")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!state.completed ? <Button variant="secondary" onClick={saveAndExit}><LogOut className="size-4" aria-hidden="true" />{t("assessment.saveExit")}</Button> : null}
          <Button variant="ghost" onClick={() => setConfirmRestart(true)}><RotateCcw className="size-4" aria-hidden="true" />{t("assessment.restart")}</Button>
        </div>
      </header>

      <div className="mt-6">
        <div className="flex justify-between text-sm font-medium">
          <span>{t("assessment.progress")} {Math.min(state.answers.length + (state.completed ? 0 : 1), TOTAL)} {t("assessment.of")} {TOTAL}</span>
          <span>{percent}%</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={t("assessment.title")}>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {confirmRestart ? (
        <Card className="mt-5 rounded-lg p-4" as="section">
          <p role="alert" className="font-medium">{t("assessment.restartConfirm")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={doRestart}>{t("assessment.restartYes")}</Button>
            <Button variant="secondary" onClick={() => setConfirmRestart(false)}>{t("assessment.cancel")}</Button>
          </div>
        </Card>
      ) : null}

      <Card className="mt-5 rounded-lg p-4 sm:p-6" as="section">
        {resumed ? <p className="mb-4 rounded-lg bg-accent/15 px-3 py-2 text-sm">{t("assessment.resumed")}</p> : null}
        <ol className="grid gap-4" aria-live="polite">
          <AssistantBubble label={t("assessment.assistant")}>{t("assessment.greeting")}</AssistantBubble>
          <AssistantBubble label={t("assessment.assistant")}>{`${t("assessment.begin")} ${t(QUESTIONS[0]!.key)}`}</AssistantBubble>
          {state.answers.map((a, i) => (
            <li key={i} className="contents">
              <ol className="grid gap-4">
                <UserBubble label={t("assessment.you")}>{a.value}</UserBubble>
                {i + 1 < TOTAL ? <AssistantBubble label={t("assessment.assistant")}>{t(QUESTIONS[i + 1]!.key)}</AssistantBubble> : null}
              </ol>
            </li>
          ))}
        </ol>
        <div ref={endRef} />

        {state.completed ? (
          <div className="mt-6 rounded-lg border border-border bg-background p-6 text-center">
            <CheckCircle2 className="mx-auto size-10 text-primary" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-semibold">{t("assessment.complete.title")}</h2>
            <p className="mt-2">{t("assessment.complete.recorded")}</p>
            <p className="mt-1 text-muted-foreground">{t("assessment.complete.ready")}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/profile" variant="secondary">{t("assessment.complete.viewProfile")}</ButtonLink>
              <ButtonLink to="/dashboard">{t("assessment.complete.continue")}</ButtonLink>
            </div>
          </div>
        ) : (
          <div className="mt-6 border-t border-border pt-4">
            {quick ? (
              <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={t("assessment.quickReplies")}>
                {quick.map((k) => (
                  <button key={k} type="button" onClick={() => void answer(t(k))} className="min-h-11 rounded-full bg-background px-4 text-sm font-medium ring-1 ring-border hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{t(k)}</button>
                ))}
              </div>
            ) : null}
            <form onSubmit={submit} className="flex items-end gap-2">
              <label htmlFor="assessment-answer" className="sr-only">{t("assessment.answerLabel")}</label>
              <textarea
                id="assessment-answer"
                ref={inputRef}
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void answer(draft); } }}
                placeholder={t("assessment.placeholder")}
                className="min-h-12 flex-1 resize-none rounded-lg bg-background px-4 py-3 text-[15px] text-foreground ring-1 ring-input placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <Button type="button" variant="secondary" className="size-12 px-0" aria-label={t("assessment.mic")} onClick={() => setMicNotice(true)}><Mic className="size-5" aria-hidden="true" /></Button>
              <Button type="submit" className="h-12" disabled={!draft.trim()} aria-label={t("assessment.send")}><Send className="size-4" aria-hidden="true" /><span className="hidden sm:inline">{t("assessment.send")}</span></Button>
            </form>
            {micNotice ? <p role="status" className="mt-3 text-sm text-muted-foreground">{t("assessment.micUnavailable")}</p> : null}
          </div>
        )}
      </Card>
    </div>
  );
}
