import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  LogOut,
  Mic,
  RotateCcw,
  Send,
  Square,
  Loader2,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Check,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAssessment,
  restartAssessment,
  saveAssessment,
  type AssessmentState,
} from "@/services/assessmentService";
import { sendAssessmentResponse } from "@/services/aiService";
import { getProfile, saveProfile } from "@/services/profileService";
import {
  ASSESSMENT_AREAS,
  createEmptyStructuredProfile,
  generateProfileSummary,
  processConversationTurn,
  type AdaptiveMessage,
  type StructuredAssessmentProfile,
} from "@/services/adaptiveAssessmentService";
import { AssistantAvatar, type AssistantState } from "@/components/voice/AssistantAvatar";
import { SpeechSynthesisButton } from "@/components/voice/SpeechSynthesisButton";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useSpeechSynthesis, type UseSpeechSynthesisReturn } from "@/hooks/useSpeechSynthesis";
import { SkillMappingReview } from "@/components/skills/SkillMappingReview";
import { extractSkillsFromAssessment } from "@/services/skillNormalizationService";
import {
  loadUserSkills,
  saveUserSkills,
  updateSkillConfirmation,
} from "@/services/skillPersistenceService";
import type { MappedSkillRecord } from "@/types/skills";
import type { EmploymentPreference } from "@/services/profileService";
import { cn } from "@/lib/utils";

const TOTAL_AREAS = ASSESSMENT_AREAS.length; // 9 assessment areas

function AssistantBubble({
  message,
  language,
  label,
  tts,
}: {
  message: AdaptiveMessage;
  language: string;
  label: string;
  tts: UseSpeechSynthesisReturn;
}) {
  const text = language === "te" ? message.textTe : message.textEn;

  return (
    <li className="flex items-end gap-2.5">
      <span className="shrink-0" aria-hidden="true">
        <AssistantAvatar
          size="sm"
          state={tts.isSpeaking && tts.speakingId === message.id ? "speaking" : "idle"}
        />
      </span>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl rounded-bl-sm px-4 py-3 text-[15px] leading-relaxed space-y-2",
          message.isClarification
            ? "bg-amber-500/10 border border-amber-500/20 text-foreground"
            : message.isFollowUp
            ? "bg-blue-500/10 border border-blue-500/20 text-foreground"
            : "bg-muted text-foreground"
        )}
      >
        <div>
          <span className="sr-only">{label}: </span>
          {text}
        </div>
        <div>
          <SpeechSynthesisButton
            text={text}
            messageId={message.id}
            tts={tts}
          />
        </div>
      </div>
    </li>
  );
}

function UserBubble({ children, label }: { children: string; label: string }) {
  return (
    <li className="flex justify-end">
      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-[15px] leading-relaxed text-primary-foreground">
        <span className="sr-only">{label}: </span>
        {children}
      </div>
    </li>
  );
}

export function AssessmentPage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [state, setState] = useState<AssessmentState | null>(null);
  const [messages, setMessages] = useState<AdaptiveMessage[]>([]);
  const [profile, setProfile] = useState<StructuredAssessmentProfile>(createEmptyStructuredProfile());
  const [currentAreaIdx, setCurrentAreaIdx] = useState(0);
  const [isReviewingSummary, setIsReviewingSummary] = useState(false);
  const [clarificationCount, setClarificationCount] = useState(0);
  const [isFollowUpActive, setIsFollowUpActive] = useState(false);
  const [completedSkills, setCompletedSkills] = useState<MappedSkillRecord[]>([]);

  const [resumed, setResumed] = useState(false);
  const [draft, setDraft] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showEmptyHint, setShowEmptyHint] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Module 4: Browser Speech Recognition (STT via Web Speech API)
  const speech = useSpeechRecognition({
    language,
    onTranscriptReady: (recognizedText) => {
      setDraft((prev) => (prev ? `${prev} ${recognizedText}` : recognizedText));
      setShowEmptyHint(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    },
  });

  // Module 5: Browser Speech Synthesis (TTS via window.speechSynthesis)
  const tts = useSpeechSynthesis({
    language,
  });

  // Initialize and load saved assessment
  useEffect(() => {
    if (!user) return;
    const saved = getAssessment(user.id);
    setState(saved);

    const savedProfile = saved.profile || createEmptyStructuredProfile();
    setProfile(savedProfile);
    const areaIdx = typeof saved.currentAreaIndex === "number" ? saved.currentAreaIndex : 0;
    setCurrentAreaIdx(areaIdx);
    setIsReviewingSummary(Boolean(saved.isReviewingSummary));
    setClarificationCount(saved.clarificationCount || 0);
    setIsFollowUpActive(Boolean(saved.isFollowUpActive));

    // If existing messages exist, restore them
    if (saved.messages && saved.messages.length > 0) {
      setMessages(saved.messages);
      setResumed(!saved.completed && saved.messages.length > 2);
    } else {
      // Create initial greeting and Question 1 messages
      const initialGreeting: AdaptiveMessage = {
        id: "msg-greeting",
        sender: "assistant",
        textEn:
          "Hello! I'm LIFEPath AI. I'll guide you through our conversational assessment across 9 livelihood areas to understand your background, skills, and goals.",
        textTe:
          "నమస్కారం! నేను LIFEPath AI. మీ విద్య, నైపుణ్యాలు, అనుభవాలు మరియు లక్ష్యాలను అర్థం చేసుకోవడానికి 9 జీవనోపాధి రంగాల వారీగా ఈ సంభాషణాత్మక అంచనాలో మీకు సహాయం చేస్తాను.",
        timestamp: new Date().toISOString(),
      };
      const initialQ0: AdaptiveMessage = {
        id: "msg-q0",
        sender: "assistant",
        areaId: "education",
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        textEn: `Let's begin with your education. ${ASSESSMENT_AREAS[0]!.baseQuestionEn}`,
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        textTe: `ముందుగా మీ విద్యార్హతలతో ప్రారంభిద్దాం. ${ASSESSMENT_AREAS[0]!.baseQuestionTe}`,
        timestamp: new Date().toISOString(),
      };
      const initialList = [initialGreeting, initialQ0];
      setMessages(initialList);

      const nextState: AssessmentState = {
        ...saved,
        messages: initialList,
        profile: savedProfile,
        currentAreaIndex: 0,
      };
      setState(nextState);
      saveAssessment(user.id, nextState);
    }

    if (saved.completed) {
      loadUserSkills(user.id).then(({ skills: savedSkills }) => {
        if (savedSkills.length > 0) {
          setCompletedSkills(savedSkills);
        } else {
          const extraction = extractSkillsFromAssessment({
            userId: user.id,
            assessment: saved,
            profile: savedProfile,
            language,
          });
          if (extraction.skills.length > 0) {
            setCompletedSkills(extraction.skills);
            void saveUserSkills(user.id, extraction.skills);
          }
        }
      });
    }
  }, [user]);

  // Scroll to latest message
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, isReviewingSummary, state?.completed]);

  // Mutual exclusion: stop speech synthesis when moving questions or changing language
  useEffect(() => {
    speech.reset();
    tts.stop();
  }, [currentAreaIdx, language]);

  if (!user || !state) return null;
  const userId = user.id;

  // Calculate percentage based on current area and completion
  const progressPercent = state.completed
    ? 100
    : isReviewingSummary
    ? 95
    : Math.min(Math.round(((currentAreaIdx) / TOTAL_AREAS) * 100), 100);

  // Overall Assistant Avatar State (Idle, Listening, Speaking, Processing)
  const assistantState: AssistantState = isProcessing
    ? "processing"
    : speech.state === "listening"
    ? "listening"
    : tts.isSpeaking
    ? "speaking"
    : "idle";

  const assistantStatusLabel =
    assistantState === "speaking"
      ? t("assessment.assistant.state.speaking")
      : assistantState === "listening"
      ? t("assessment.assistant.state.listening")
      : assistantState === "processing"
      ? t("assessment.assistant.state.processing")
      : t("assessment.assistant.state.idle");

  const syncToStudentProfile = async (prof: StructuredAssessmentProfile) => {
    if (!user) return;
    try {
      const current = await getProfile(user, language);
      const practical = prof.skills?.practicalSkills || [];
      const technical = prof.skills?.technicalSkills || [];
      const allSkills = [...practical, ...technical].filter(Boolean);
      await saveProfile(user.id, {
        ...current,
        highest_education: prof.education?.level || current.highest_education,
        qualification: prof.education?.fieldOrCert || current.qualification,
        existing_skills: allSkills.length > 0 ? allSkills.join(", ") : current.existing_skills,
        work_experience: prof.workExperience?.rawText || current.work_experience,
        traditional_occupation: prof.traditionalOccupation?.rawText || current.traditional_occupation,
        areas_of_interest: prof.interests?.rawText || current.areas_of_interest,
        employment_preference: (prof.careerGoals?.pathway as EmploymentPreference) || current.employment_preference,
      });
    } catch (e) {
      console.warn("Failed to sync profile:", e);
    }
  };

  const handleSendAnswer = async (textToSend?: string) => {
    const raw = typeof textToSend === "string" ? textToSend : draft;
    const text = raw.trim();
    if (!text) {
      setShowEmptyHint(true);
      setTimeout(() => setShowEmptyHint(false), 4000);
      return;
    }
    if (!state || state.completed || isProcessing) return;

    setShowEmptyHint(false);
    setIsProcessing(true);
    tts.stop();
    speech.reset();

    const userMsgId = `user-msg-${Date.now()}`;
    const userMessage: AdaptiveMessage = {
      id: userMsgId,
      sender: "user",
      textEn: text,
      textTe: text,
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setDraft("");

    try {
      // Simulate brief processing for natural counselor cadence
      await new Promise((r) => setTimeout(r, 250));

      // Process conversation turn through adaptive state machine
      const result = processConversationTurn({
        userInput: text,
        currentAreaIndex: currentAreaIdx,
        profile,
        clarificationCount,
        isReviewingSummary,
        isFollowUpActive,
      });

      const assistantMsgId = `assistant-msg-${Date.now()}`;
      const nextAreaId = ASSESSMENT_AREAS[result.nextAreaIndex]?.id;
      const assistantMessage: AdaptiveMessage = {
        id: assistantMsgId,
        sender: "assistant",
        ...(nextAreaId !== undefined && { areaId: nextAreaId }),
        textEn: result.assistantMessage.en,
        textTe: result.assistantMessage.te,
        isFollowUp: result.assistantMessage.isFollowUp,
        isClarification: result.assistantMessage.isClarification,
        isRepetition: result.assistantMessage.isRepetition,
        isSummary: result.assistantMessage.isSummary,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...newMessages, assistantMessage];
      setMessages(finalMessages);
      setProfile(result.nextProfile);
      setCurrentAreaIdx(result.nextAreaIndex);
      setIsReviewingSummary(result.isReadyForSummary);
      setClarificationCount(result.clarificationCount);
      setIsFollowUpActive(Boolean(result.assistantMessage.isFollowUp));

      // Synchronize answers array for backward compatibility
      const updatedAnswers = [
        ...state.answers,
        { question: currentAreaIdx + 1, value: text },
      ];

      // Update and persist state
      const nextState: AssessmentState = {
        currentQuestion: result.nextAreaIndex,
        answers: updatedAnswers,
        completed: result.isCompleted,
        updatedAt: new Date().toISOString(),
        profile: result.nextProfile,
        messages: finalMessages,
        currentAreaIndex: result.nextAreaIndex,
        isReviewingSummary: result.isReadyForSummary,
        clarificationCount: result.clarificationCount,
        isFollowUpActive: Boolean(result.assistantMessage.isFollowUp),
      };

      setState(nextState);
      saveAssessment(userId, nextState);
      void syncToStudentProfile(result.nextProfile);

      if (result.isCompleted) {
        const extraction = extractSkillsFromAssessment({
          userId,
          assessment: nextState,
          profile: result.nextProfile,
          language,
        });
        if (extraction.skills.length > 0) {
          setCompletedSkills(extraction.skills);
          await saveUserSkills(userId, extraction.skills);
        }
      }

      // Notify aiService session
      await sendAssessmentResponse(
        { id: "local", answers: state.answers },
        { question: currentAreaIdx + 1, value: text }
      );

      inputRef.current?.focus();
    } finally {
      setIsProcessing(false);
    }
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    const textToSend = draft.trim() || inputRef.current?.value.trim() || "";
    void handleSendAnswer(textToSend);
  }

  function handleConfirmSummary() {
    void handleSendAnswer(language === "te" ? "అవును, నిర్ధారించు" : "Yes, confirm and submit");
  }

  function saveAndExit() {
    tts.stop();
    speech.reset();
    if (state) saveAssessment(userId, { ...state, updatedAt: new Date().toISOString() });
    void navigate({ to: "/dashboard" });
  }

  function doRestart() {
    tts.stop();
    speech.reset();
    const restarted = restartAssessment(userId);
    setState(restarted);
    setProfile(createEmptyStructuredProfile());
    setCurrentAreaIdx(0);
    setIsReviewingSummary(false);
    setClarificationCount(0);
    setIsFollowUpActive(false);
    setResumed(false);
    setConfirmRestart(false);
    setDraft("");
    setCompletedSkills([]);

    // Initialize fresh greeting
    const initialGreeting: AdaptiveMessage = {
      id: "msg-greeting",
      sender: "assistant",
      textEn:
        "Hello! I'm LIFEPath AI. I'll guide you through our conversational assessment across 9 livelihood areas to understand your background, skills, and goals.",
      textTe:
        "నమస్కారం! నేను LIFEPath AI. మీ విద్య, నైపుణ్యాలు, అనుభవాలు మరియు లక్ష్యాలను అర్థం చేసుకోవడానికి 9 జీవనోపాధి రంగాల వారీగా ఈ సంభాషణాత్మక అంచనాలో మీకు సహాయం చేస్తాను.",
      timestamp: new Date().toISOString(),
    };
    const initialQ0: AdaptiveMessage = {
      id: "msg-q0",
      sender: "assistant",
      areaId: "education",
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      textEn: `Let's begin with your education. ${ASSESSMENT_AREAS[0]!.baseQuestionEn}`,
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      textTe: `ముందుగా మీ విద్యార్హతలతో ప్రారంభిద్దాం. ${ASSESSMENT_AREAS[0]!.baseQuestionTe}`,
      timestamp: new Date().toISOString(),
    };
    const initialList = [initialGreeting, initialQ0];
    setMessages(initialList);
    const nextState: AssessmentState = {
      ...restarted,
      messages: initialList,
      profile: createEmptyStructuredProfile(),
      currentAreaIndex: 0,
    };
    setState(nextState);
    saveAssessment(userId, nextState);
  }

  const handleConfirmCompletedSkill = async (skillId: string) => {
    if (!user) return;
    const res = await updateSkillConfirmation(user.id, skillId, "confirmed");
    if (res.ok && res.updatedSkill) {
      setCompletedSkills((prev) =>
        prev.map((s) => (s.skill_id === skillId ? res.updatedSkill! : s))
      );
    }
  };

  const handleRejectCompletedSkill = async (skillId: string) => {
    if (!user) return;
    const res = await updateSkillConfirmation(user.id, skillId, "rejected");
    if (res.ok) {
      setCompletedSkills((prev) => prev.filter((s) => s.skill_id !== skillId));
    }
  };

  const handleAddCompletedSkill = async (newSkill: MappedSkillRecord) => {
    if (!user) return;
    const updated = [newSkill, ...completedSkills.filter((s) => s.skill_id !== newSkill.skill_id)];
    setCompletedSkills(updated);
    await saveUserSkills(user.id, updated);
  };

  const handleSpeak = (text: string, id: string) => {
    if (speech.state === "listening") {
      speech.stopListening();
    }
    tts.speak(text, id);
  };

  const handleMicClick = () => {
    if (isProcessing) return;
    if (speech.state === "listening") {
      speech.stopListening();
    } else {
      tts.stop();
      speech.startListening();
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const currentArea = ASSESSMENT_AREAS[currentAreaIdx] ?? ASSESSMENT_AREAS[0]!;
  const summaryData = generateProfileSummary(profile, language);

  return (
    <div className="mx-auto flex max-w-3xl flex-col px-4 py-6 sm:px-7 sm:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">{t("assessment.title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground flex items-center gap-1.5">
            <span>{t("assessment.assistant")}</span>
            <span className="text-xs px-2 py-0.5 rounded bg-muted/60 text-muted-foreground border border-border/40 inline-flex items-center gap-1">
              <ShieldCheck className="size-3 text-primary" />
              {t("assessment.ruleBasedNotice")}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setConfirmRestart(true)}>
            <RotateCcw className="size-4 mr-1.5" aria-hidden="true" />
            {t("assessment.restart")}
          </Button>
          <Button variant="secondary" size="sm" onClick={saveAndExit}>
            <LogOut className="size-4 mr-1.5" aria-hidden="true" />
            {t("assessment.saveAndExit")}
          </Button>
        </div>
      </header>

      {/* Assistant Status and Progress Card */}
      <Card className="mt-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between rounded-xl bg-card border border-border/80 shadow-sm">
        <div className="flex items-center gap-3">
          <AssistantAvatar size="md" state={assistantState} />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-foreground">
                {t("assessment.assistant")}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border",
                  assistantState === "idle" && "bg-muted text-muted-foreground border-border",
                  assistantState === "listening" && "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
                  assistantState === "speaking" && "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30",
                  assistantState === "processing" && "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    assistantState === "idle" && "bg-teal-500",
                    assistantState === "listening" && "bg-blue-500",
                    assistantState === "speaking" && "bg-purple-500",
                    assistantState === "processing" && "bg-amber-500 animate-spin"
                  )}
                  aria-hidden="true"
                />
                {assistantStatusLabel}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("assessment.assistant.tagline")}
            </p>
          </div>
        </div>

        {/* Dynamic 9-Area Progress Indicator */}
        <div className="w-full sm:w-56 flex flex-col gap-1.5 self-stretch sm:self-auto justify-center">
          <div className="flex justify-between text-xs font-medium text-muted-foreground">
            <span>
              {t("assessment.area")} {Math.min(currentAreaIdx + 1, TOTAL_AREAS)} {t("assessment.of")}{" "}
              {TOTAL_AREAS}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            aria-label={t("assessment.title")}
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[11px] text-muted-foreground truncate font-medium">
            {language === "te" ? currentArea.titleTe : currentArea.titleEn}
          </span>
        </div>
      </Card>

      {confirmRestart ? (
        <Card className="mt-5 rounded-lg p-4" as="section">
          <p role="alert" className="font-medium">
            {t("assessment.restartConfirm")}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={doRestart}>{t("assessment.restartYes")}</Button>
            <Button variant="secondary" onClick={() => setConfirmRestart(false)}>
              {t("assessment.cancel")}
            </Button>
          </div>
        </Card>
      ) : null}

      <Card className="mt-5 rounded-lg p-4 sm:p-6" as="section">
        {resumed ? (
          <p className="mb-4 rounded-lg bg-accent/15 px-3 py-2 text-sm">{t("assessment.resumed")}</p>
        ) : null}

        {/* Dynamic Conversational Turns */}
        <ol className="grid gap-4" aria-live="polite">
          {messages.map((m) =>
            m.sender === "assistant" ? (
              <AssistantBubble
                key={m.id}
                message={m}
                language={language}
                label={t("assessment.assistant")}
                tts={tts}
              />
            ) : (
              <UserBubble key={m.id} label={t("assessment.you")}>
                {language === "te" && m.textTe ? m.textTe : m.textEn}
              </UserBubble>
            )
          )}
        </ol>

        {/* Summary Card before final completion */}
        {isReviewingSummary && !state.completed && (
          <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-5 animate-in fade-in">
            <div className="flex items-center gap-2 text-primary font-semibold text-lg">
              <CheckCircle2 className="size-5" />
              <h3>{summaryData.title}</h3>
            </div>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              {t("assessment.summary.subtitle")}
            </p>

            <dl className="grid gap-2.5 sm:grid-cols-2 text-xs">
              {summaryData.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-background border border-border/60 flex flex-col justify-between"
                >
                  <dt className="font-medium text-muted-foreground flex items-center justify-between">
                    <span>{item.label}</span>
                    <span
                      className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded font-normal",
                        item.status === "known"
                          ? "bg-teal-500/10 text-teal-700 dark:text-teal-300"
                          : item.status === "needs_clarification"
                          ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {item.status === "known"
                        ? t("assessment.summary.status.known")
                        : item.status === "needs_clarification"
                        ? t("assessment.summary.status.needs_clarification")
                        : t("assessment.summary.status.unknown")}
                    </span>
                  </dt>
                  <dd className="font-semibold text-foreground mt-1 text-sm">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                onClick={handleConfirmSummary}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-5"
                disabled={isProcessing}
              >
                <Check className="size-4 mr-1.5" />
                {t("assessment.summary.confirm")}
              </Button>
              <span className="text-xs text-muted-foreground">
                {language === "te"
                  ? "లేదా ఏదైనా మార్చడానికి క్రింద మీ సమాధానాన్ని టైప్ చేయండి"
                  : "Or type any correction below before submitting"}
              </span>
            </div>
          </div>
        )}

        <div ref={endRef} />

        {state.completed ? (
          <div className="space-y-6">
            <div className="mt-6 rounded-lg border border-border bg-background p-6 text-center animate-in fade-in">
              <CheckCircle2 className="mx-auto size-10 text-primary" aria-hidden="true" />
              <h2 className="mt-3 text-2xl font-semibold">{t("assessment.complete.title")}</h2>
              <p className="mt-2 text-foreground font-medium">{t("assessment.complete.recorded")}</p>
              <p className="mt-1 text-muted-foreground text-sm">{t("assessment.complete.ready")}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <ButtonLink to="/profile" variant="secondary">
                  {t("assessment.complete.viewProfile")}
                </ButtonLink>
                <ButtonLink to="/recommendations" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Sparkles className="size-4 mr-1.5" />
                  {t("dashboard.recommendations.action")}
                </ButtonLink>
                <ButtonLink to="/dashboard" variant="ghost">
                  {t("assessment.complete.continue")}
                </ButtonLink>
              </div>
            </div>

            {completedSkills.length > 0 && (
              <div className="mt-6 animate-in fade-in">
                <SkillMappingReview
                  skills={completedSkills}
                  onConfirmSkill={handleConfirmCompletedSkill}
                  onRejectSkill={handleRejectCompletedSkill}
                  onAddSkill={handleAddCompletedSkill}
                  userId={userId}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 border-t border-border pt-4">
            {/* Quick Helper Actions: Repeat & Explain Simply */}
            <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Conversation helpers">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  void handleSendAnswer(
                    language === "te" ? "ప్రశ్నను మళ్ళీ చెప్పండి" : "Please repeat the question."
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3 py-1.5 text-xs font-medium text-foreground ring-1 ring-border/50 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 transition-colors"
              >
                <RefreshCw className="size-3 text-muted-foreground" />
                {t("assessment.action.repeat")}
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  void handleSendAnswer(
                    language === "te" ? "నాకు అర్థం కాలేదు, సులభంగా చెప్పండి" : "I don't understand, please explain simply."
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/20 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 transition-colors"
              >
                <HelpCircle className="size-3 text-amber-600 dark:text-amber-400" />
                {t("assessment.action.simplify")}
              </button>

              {/* Area Context Quick Replies */}
              {!isReviewingSummary &&
                currentArea?.quickReplies &&
                currentArea.quickReplies.map((qr) => (
                  <button
                    key={qr.en}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => void handleSendAnswer(language === "te" ? qr.te : qr.en)}
                    className="min-h-8 rounded-full bg-background px-3 py-1 text-xs font-medium text-foreground ring-1 ring-border hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 transition-colors"
                  >
                    {language === "te" ? qr.te : qr.en}
                  </button>
                ))}
            </div>

            {/* Empty Input Alert */}
            {showEmptyHint && (
              <div className="mb-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm flex items-center gap-2.5 animate-in fade-in">
                <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{t("assessment.assistant.emptyHint")}</span>
              </div>
            )}

            <form onSubmit={submit} className="flex flex-col gap-3">
              <div className="flex items-end gap-2 sm:gap-3">
                {/* Microphone trigger button beside the answer input */}
                <button 
                  type="button"
                  onClick={handleMicClick}
                  disabled={isProcessing}
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm",
                    isProcessing && "opacity-50 cursor-not-allowed",
                    speech.state === "idle"
                      ? "bg-muted text-foreground hover:bg-accent hover:text-accent-foreground hover:scale-105 active:scale-95"
                      : speech.state === "listening"
                      ? "bg-red-600 text-white animate-pulse shadow-md shadow-red-500/30"
                      : speech.state === "ready"
                      ? "bg-emerald-600 text-white shadow-sm hover:scale-105 active:scale-95"
                      : speech.state === "error"
                      ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
                      : "bg-muted text-muted-foreground"
                  )}
                  aria-label={
                    speech.state === "listening"
                      ? t("assessment.voice.stop")
                      : t("assessment.voice.start")
                  }
                  title={
                    speech.state === "listening"
                      ? t("assessment.voice.stop")
                      : !speech.isSupported
                      ? t("assessment.voice.err.notSupportedBrowser")
                      : t("assessment.voice.start")
                  }
                >
                  {speech.state === "listening" ? (
                    <Square className="size-4 fill-current" />
                  ) : speech.state === "requesting" || speech.state === "processing" ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <Mic className="size-5" />
                  )}
                </button>
                
                <div className="relative flex-1">
                  <textarea
                    ref={inputRef}
                    disabled={isProcessing}
                    className={cn(
                      "min-h-[3rem] w-full resize-none rounded-2xl border border-input bg-background px-5 py-3 pr-14 text-[15px] shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary transition-opacity",
                      isProcessing && "opacity-60 cursor-not-allowed"
                    )}
                    placeholder={t("assessment.input.placeholder")}
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (!isProcessing && draft.trim()) {
                          void handleSendAnswer(draft);
                        }
                      }
                    }}
                  />
                  <button
                    type="submit"
                    disabled={isProcessing || !draft.trim()}
                    className={cn(
                      "absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95",
                      !draft.trim() && "opacity-60 hover:opacity-90"
                    )}
                    aria-label="Send message"
                  >
                    {isProcessing ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4 ml-0.5" />
                    )}
                  </button>
                </div>
              </div>
              
              <div className="mt-2.5 flex flex-col items-center gap-1.5">
                <p className="text-center text-[11px] sm:text-xs text-muted-foreground/80">
                  {t("assessment.assistant.introHelp")}
                </p>
                <button 
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    if (isProcessing) return;
                    void handleSendAnswer(t("assessment.preferNotToAnswer"));
                  }}
                  className={cn(
                    "text-xs text-muted-foreground underline underline-offset-4 transition-colors",
                    isProcessing ? "opacity-40 cursor-not-allowed" : "hover:text-foreground"
                  )}
                >
                  {t("assessment.preferNotToAnswer")}
                </button>
              </div>
            </form>
          </div>
        )}
      </Card>
    </div>
  );
}
