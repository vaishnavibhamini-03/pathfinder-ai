<<<<<<< Updated upstream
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
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { SkillMappingReview } from "@/components/skills/SkillMappingReview";
import { extractSkillsFromAssessment } from "@/services/skillNormalizationService";
import {
  loadUserSkills,
  saveUserSkills,
  updateSkillConfirmation,
} from "@/services/skillPersistenceService";
import type { MappedSkillRecord } from "@/types/skills";
import { cn } from "@/lib/utils";

const TOTAL_AREAS = ASSESSMENT_AREAS.length; // 9 assessment areas

function AssistantBubble({
  message,
  language,
  label,
  isSpeaking,
  onSpeak,
  onStop,
}: {
  message: AdaptiveMessage;
  language: string;
  label: string;
  isSpeaking: boolean;
  onSpeak: (text: string, id: string) => void;
  onStop: () => void;
}) {
  const text = language === "te" ? message.textTe : message.textEn;

  return (
    <li className="flex items-end gap-2.5">
      <span className="shrink-0" aria-hidden="true">
        <AssistantAvatar size="sm" state={isSpeaking ? "speaking" : "idle"} />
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
            isSpeaking={isSpeaking}
            isCurrentMessage={isSpeaking}
            onSpeak={onSpeak}
            onStop={onStop}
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
=======
import { useState, useRef, useEffect } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Mic, Send, Bot, User, CheckCircle2, AlertCircle, Square, Loader2 } from "lucide-react";
import { StudentLayout } from "@/components/student/StudentLayout";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { Button, ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { VoiceRecognitionPanel } from "@/components/voice/VoiceInput";
import { SpeechSynthesisButton } from "@/components/voice/SpeechSynthesisButton";
import { AssistantAvatar, type AssistantState } from "@/components/voice/AssistantAvatar";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { getAssessment, startAssessment, submitResponse, completeAssessment, emptyAssessment, type AssessmentState, MOCK_QUESTIONS } from "@/services/assessmentService";
import type { TranslationKey } from "@/translations";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  sender: "ai" | "user";
  text: string | TranslationKey;
  isKey?: boolean;
  questionIndex?: number;
};



export function AssessmentPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [completed, setCompleted] = useState(false);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showEmptyHint, setShowEmptyHint] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);

  // Browser-native Speech Recognition (STT via Web Speech API)
  const speech = useSpeechRecognition({
    language,
    onTranscriptReady: (recognizedText) => {
      setInputValue((prev) => (prev ? `${prev} ${recognizedText}` : recognizedText));
      setShowEmptyHint(false);
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 50);
    },
  });

  // Browser-native Speech Synthesis (TTS via window.speechSynthesis)
>>>>>>> Stashed changes
  const tts = useSpeechSynthesis({
    language,
  });

<<<<<<< Updated upstream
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
    : speech.isListening
=======
  const isListening =
    speech.state === "listening" ||
    speech.state === "requesting" ||
    speech.state === "processing";
  const isInputLocked = isListening || isSubmitting;

  // Real-time assistant avatar state (idle, listening, speaking, processing)
  const assistantState: AssistantState = isSubmitting
    ? "processing"
    : speech.state === "listening" || speech.state === "requesting"
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
  // Sync structured profile with student profile
  const syncToStudentProfile = (prof: StructuredAssessmentProfile) => {
    const existing = getProfile(user, language);
    const allSkills = [
      ...prof.skills.practicalSkills,
      ...prof.skills.technicalSkills,
      ...prof.skills.toolsOrEquipment,
    ].filter(Boolean);

    saveProfile(userId, {
      ...existing,
      highest_education: prof.education.level || existing.highest_education,
      qualification: prof.education.fieldOrCert || existing.qualification,
      existing_skills: allSkills.join(", ") || existing.existing_skills,
      technical_skills: prof.skills.technicalSkills.join(", ") || existing.technical_skills,
      vocational_skills: prof.skills.toolsOrEquipment.join(", ") || existing.vocational_skills,
      work_experience:
        prof.workExperience.hasExperience === false
          ? "No prior work experience"
          : prof.workExperience.roles.join(", ") || existing.work_experience,
      traditional_occupation: prof.traditionalOccupation.occupationName || existing.traditional_occupation,
      current_livelihood: prof.currentLivelihood.statusText || existing.current_livelihood,
      areas_of_interest: prof.interests.preferredActivities.join(", ") || existing.areas_of_interest,
      employment_preference: prof.careerGoals.pathway || existing.employment_preference,
    });
  };

  async function handleSendAnswer(value: string) {
    const text = value.trim();
    if (!text) {
=======
  // Reset speech recognition & stop TTS when current question changes
  useEffect(() => {
    speech.reset();
    tts.stop();
  }, [currentQIndex]);

  useEffect(() => {
    if (!user) return;
    async function init() {
      try {
        if (!user) return;
        const saved = await getAssessment(user.id);
        
        let sid = saved.session_id;
        if (!sid) {
          sid = await startAssessment(user.id);
        }
        setSessionId(sid);

        if (saved && saved.completed) {
          setCompleted(true);
        } else {
          // Initial state
          const q0 = MOCK_QUESTIONS[0];
          setMessages([
            { id: "intro", sender: "ai", text: "assessment.ai.intro", isKey: true },
            { id: "q0", sender: "ai", text: q0 ? q0.text[language] : "", isKey: false, questionIndex: 0 }
          ]);
          setCurrentQIndex(0);
        }
      } catch (err) {
        console.error(err);
      }
    }
    init();
  }, [user]);

  // When language changes, update any assistant question messages dynamically and stop active speech
  useEffect(() => {
    tts.stop();
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.sender === "ai" && typeof msg.questionIndex === "number") {
          const q = MOCK_QUESTIONS[msg.questionIndex];
          if (q) {
            return { ...msg, text: q.text[language] };
          }
        }
        return msg;
      })
    );
  }, [language]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (!user) return null;

  const handleSend = async () => {
    if (isInputLocked) return;
    if (!inputValue.trim()) {
>>>>>>> Stashed changes
      setShowEmptyHint(true);
      setTimeout(() => setShowEmptyHint(false), 4000);
      return;
    }
<<<<<<< Updated upstream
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
      syncToStudentProfile(result.nextProfile);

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
  }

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
    // Mutual exclusion: stop listening before speaking
    if (speech.isListening) {
      speech.stopListening();
    }
    tts.speak(text, id);
  };

  const handleMicClick = () => {
    if (isProcessing) return;
    if (speech.isListening) {
      speech.stopListening();
    } else {
      // Mutual exclusion: stop speech before recording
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
        <div className="flex flex-wrap gap-2">
          {!state.completed ? (
            <Button variant="secondary" onClick={saveAndExit}>
              <LogOut className="size-4" aria-hidden="true" />
              {t("assessment.saveExit")}
            </Button>
          ) : null}
          <Button variant="ghost" onClick={() => setConfirmRestart(true)}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {t("assessment.restart")}
          </Button>
        </div>
      </header>

      {/* Animated Assistant Companion Header */}
      <Card
        className="mt-5 rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        as="section"
      >
        <div className="flex items-center gap-3.5">
          <AssistantAvatar state={assistantState} size="md" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-base sm:text-lg text-foreground">
                {t("assessment.assistant.name")}
              </h2>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide transition-colors",
                  assistantState === "idle" && "bg-muted text-muted-foreground border border-border/50",
                  assistantState === "listening" &&
                    "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 animate-pulse",
                  assistantState === "speaking" &&
                    "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20",
                  assistantState === "processing" &&
                    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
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
                isSpeaking={tts.isSpeaking && tts.currentMessageId === m.id}
                onSpeak={handleSpeak}
                onStop={tts.stop}
              />
            ) : (
              <UserBubble key={m.id} label={t("assessment.you")}>
                {m.textEn}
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
=======
    setShowEmptyHint(false);
    
    setIsSubmitting(true);
    const answerText = inputValue.trim();
    
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: answerText,
    };
    
    setInputValue("");
    tts.stop();
    speech.reset();
    
    const nextQIndex = currentQIndex + 1;
    
    try {
      if (nextQIndex < MOCK_QUESTIONS.length) {
        const nextQuestion = MOCK_QUESTIONS[nextQIndex];
        const nextAiMsg: Message = {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: nextQuestion ? nextQuestion.text[language] : "",
          isKey: false,
          questionIndex: nextQIndex,
        };
        
        const newMessages = [...messages, userMsg, nextAiMsg];
        setMessages(newMessages);
        setCurrentQIndex(nextQIndex);
        
        const currentQuestion = MOCK_QUESTIONS[currentQIndex];
        if (sessionId && currentQuestion) {
          await submitResponse(sessionId, currentQuestion.questionId, answerText, language);
        }
      } else {
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setCompleted(true);
        const currentQuestion = MOCK_QUESTIONS[currentQIndex];
        if (sessionId && currentQuestion) {
          await submitResponse(sessionId, currentQuestion.questionId, answerText, language);
          await completeAssessment(sessionId);
        }
      }
    } catch (err) {
      console.error("Failed to submit assessment response:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = async () => {
    tts.stop();
    speech.reset();
    if (user) {
      try {
        const sid = await startAssessment(user.id);
        setSessionId(sid);
      } catch(e) {}
    }
    setCompleted(false);
    setCurrentQIndex(0);
    const q0 = MOCK_QUESTIONS[0];
    setMessages([
      { id: "intro", sender: "ai", text: "assessment.ai.intro", isKey: true },
      { id: "q0", sender: "ai", text: q0 ? q0.text[language] : "", isKey: false, questionIndex: 0 }
    ]);
    setInputValue("");
    setShowRestartConfirm(false);
  };

  const handleSaveExit = () => {
    tts.stop();
    speech.reset();
    // Already saving on every send, just navigate
    router.navigate({ to: "/dashboard" });
  };

  if (completed) {
    return (
      <StudentLayout>
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-7 sm:py-20">
          <Card className="rounded-lg p-8 text-center sm:p-12 shadow-md">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-primary/10 text-primary mb-6">
              <CheckCircle2 className="size-8" aria-hidden="true" />
            </span>
            <h1 className="text-3xl font-semibold sm:text-4xl mb-4">{t("assessment.complete")}</h1>
            <p className="text-lg text-muted-foreground mb-2">{t("assessment.recorded")}</p>
            <p className="text-muted-foreground mb-10">{t("assessment.ready")}</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <ButtonLink to="/profile" size="lg" className="w-full sm:w-auto">
                {t("assessment.viewProfile")}
              </ButtonLink>
              <ButtonLink to="/recommendations" variant="secondary" size="lg" className="w-full sm:w-auto">
                {t("assessment.continue")}
              </ButtonLink>
            </div>
            
            <div className="mt-12 pt-8 border-t border-border">
              <Button variant="ghost" onClick={() => setShowRestartConfirm(true)} className="text-muted-foreground">
                {t("assessment.restart")}
              </Button>
              {showRestartConfirm && (
                <div className="mt-4 p-4 rounded-md bg-destructive/10 text-destructive text-sm text-left flex items-start gap-3">
                  <AlertCircle className="size-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">{t("assessment.restartConfirm")}</p>
                    <div className="mt-3 flex gap-3">
                      <Button size="sm" variant="destructive" onClick={handleRestart}>Yes, restart</Button>
                      <Button size="sm" variant="outline" onClick={() => setShowRestartConfirm(false)}>Cancel</Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </StudentLayout>
    );
  }

  const progressPct = Math.round((currentQIndex / MOCK_QUESTIONS.length) * 100);

  return (
    <StudentLayout>
      <div className="mx-auto flex h-full max-w-4xl flex-col px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold sm:text-3xl">{t("assessment.title")}</h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">{t("assessment.subtitle")}</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={handleSaveExit}>
              {t("assessment.saveExit")}
            </Button>
            <div className="relative group">
              <Button variant="ghost" size="sm" onClick={() => setShowRestartConfirm(true)} className="text-muted-foreground">
                {t("assessment.restart")}
              </Button>
              {showRestartConfirm && (
                <div className="absolute right-0 top-full mt-2 w-72 rounded-md bg-popover p-4 shadow-lg ring-1 ring-border z-10">
                  <p className="text-sm font-medium">{t("assessment.restartConfirm")}</p>
                  <div className="mt-3 flex gap-2 justify-end">
                    <Button size="sm" variant="ghost" onClick={() => setShowRestartConfirm(false)}>Cancel</Button>
                    <Button size="sm" variant="destructive" onClick={handleRestart}>Restart</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <Card className="flex flex-1 flex-col overflow-hidden rounded-xl border-border bg-card shadow-sm">
          {/* Animated Assistant Companion Header */}
          <div className="border-b border-border bg-muted/20 px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <AssistantAvatar
                state={assistantState}
                size="md"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-base sm:text-lg text-foreground">
                    {t("assessment.assistant.name")}
                  </h2>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide transition-colors",
                      assistantState === "idle" && "bg-muted text-muted-foreground border border-border/50",
                      assistantState === "listening" && "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 animate-pulse",
                      assistantState === "speaking" && "bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20",
                      assistantState === "processing" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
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

            <div className="w-full sm:w-60 flex flex-col gap-1.5 self-stretch sm:self-auto justify-center">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>{t("assessment.progress").replace("{current}", (currentQIndex + 1).toString()).replace("{total}", MOCK_QUESTIONS.length.toString())}</span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div 
                  className="h-full bg-primary transition-all duration-500 ease-out" 
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="flex flex-col gap-6">
              {messages.map((msg) => {
                const isAi = msg.sender === "ai";
                const content = msg.isKey ? t(msg.text as TranslationKey) : msg.text;
                return (
                  <div key={msg.id} className={cn("flex w-full", isAi ? "justify-start" : "justify-end")}>
                    <div className={cn("flex max-w-[85%] sm:max-w-[75%] gap-3", isAi ? "flex-row" : "flex-row-reverse")}>
                      <div className={cn(
                        "shrink-0 mt-1",
                        isAi ? "size-9" : "grid size-8 place-items-center rounded-full bg-muted text-muted-foreground"
                      )}>
                        {isAi ? (
                          <AssistantAvatar
                            size="sm"
                            state={tts.isSpeaking && tts.currentMessageId === msg.id ? "speaking" : "idle"}
                          />
                        ) : (
                          <User className="size-4" />
                        )}
                      </div>
                      <div className={cn(
                        "rounded-2xl px-5 py-3.5 text-[15px] leading-relaxed",
                        isAi 
                          ? "bg-muted text-foreground rounded-tl-none" 
                          : "bg-primary text-primary-foreground rounded-tr-none"
                      )}>
                        <div>{content}</div>
                        {isAi && (
                          <SpeechSynthesisButton
                            text={content}
                            messageId={msg.id}
                            tts={{
                              ...tts,
                              speak: (txt, id) => {
                                if (speech.state === "listening" || speech.state === "requesting") {
                                  speech.stopListening();
                                }
                                tts.speak(txt, id);
                              },
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="border-t border-border bg-card p-4 sm:p-6 space-y-3">
            {/* Empty Input Guidance Alert */}
            {showEmptyHint && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2">
>>>>>>> Stashed changes
                <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{t("assessment.assistant.emptyHint")}</span>
              </div>
            )}

<<<<<<< Updated upstream
            {/* Live Listening Feedback */}
            {speech.isListening && (
              <div className="mb-3 p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-300 text-xs flex items-center justify-between gap-2 animate-pulse">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-blue-500 animate-ping" />
                  <span>{speech.interimText || t("assessment.voice.listening")}</span>
                </div>
                <button
                  type="button"
                  onClick={speech.stopListening}
                  className="text-xs underline hover:text-foreground font-medium"
                >
                  {t("assessment.voice.stop")}
                </button>
              </div>
            )}

            {/* Voice Error Notice if any */}
            {speech.errorMessage && (
              <p role="status" className="mb-3 text-xs text-destructive bg-destructive/10 p-2 rounded">
                {speech.errorMessage}
              </p>
            )}

            {/* Input Form with Voice Button */}
            <form onSubmit={submit} className="flex items-end gap-2">
              <label htmlFor="assessment-answer" className="sr-only">
                {t("assessment.answerLabel")}
              </label>
              <textarea
                id="assessment-answer"
                ref={inputRef}
                rows={1}
                disabled={isProcessing}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    const textToSend = draft.trim() || inputRef.current?.value.trim() || "";
                    void handleSendAnswer(textToSend);
                  }
                }}
                placeholder={
                  isReviewingSummary
                    ? language === "te"
                      ? "సరిగ్గా ఉంటే 'నిర్ధారించు' చెప్పండి లేదా సవరణలను టైప్ చేయండి…"
                      : "Type a correction or confirm your profile…"
                    : t("assessment.placeholder")
                }
                className="min-h-12 flex-1 resize-none rounded-lg bg-background px-4 py-3 text-[15px] text-foreground ring-1 ring-input placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />

              {/* Microphone Voice Input Button */}
              <Button
                type="button"
                variant={speech.isListening ? "default" : "secondary"}
                className={cn(
                  "size-12 px-0 transition-all",
                  speech.isListening && "bg-blue-600 hover:bg-blue-700 text-white animate-pulse"
                )}
                aria-label={speech.isListening ? t("assessment.voice.stop") : t("assessment.mic")}
                title={speech.isListening ? t("assessment.voice.stop") : t("assessment.mic")}
                disabled={isProcessing}
                onClick={handleMicClick}
              >
                {speech.isListening ? (
                  <Square className="size-4 fill-current" />
                ) : (
                  <Mic className="size-5" aria-hidden="true" />
                )}
              </Button>

              {/* Send Button */}
              <Button
                type="submit"
                className="h-12"
                disabled={isProcessing}
                aria-label={t("assessment.send")}
              >
                {isProcessing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
                <span className="hidden sm:inline ml-1.5">{t("assessment.send")}</span>
              </Button>
            </form>

            <p className="mt-2 text-center text-[11px] sm:text-xs text-muted-foreground">
              {t("assessment.assistant.introHelp")}
            </p>
          </div>
        )}
      </Card>
    </div>
=======
            {/* Browser-Native Speech Recognition Panel (Listening, Processing, Ready, Error) */}
            <VoiceRecognitionPanel
              recognition={speech}
              onAcceptTranscript={(text) => {
                setInputValue((prev) => (prev ? `${prev} ${text}` : text));
                setTimeout(() => {
                  textareaRef.current?.focus();
                }, 50);
              }}
              onSwitchToTyping={() => {
                textareaRef.current?.focus();
              }}
            />

            <div className="flex items-end gap-2 sm:gap-3">
              {/* Microphone trigger button beside the answer input */}
              <button 
                type="button"
                onClick={() => {
                  if (isSubmitting) return;
                  if (speech.state === "listening") {
                    speech.stopListening();
                  } else {
                    // Mutual exclusion: Stop assistant speech before microphone begins listening
                    tts.stop();
                    speech.startListening();
                  }
                }}
                disabled={speech.state === "requesting" || speech.state === "processing" || isSubmitting}
                className={cn(
                  "grid size-12 shrink-0 place-items-center rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm",
                  (speech.state === "requesting" || speech.state === "processing" || isSubmitting) && "opacity-50 cursor-not-allowed",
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
                  ref={textareaRef}
                  disabled={isSubmitting}
                  className={cn(
                    "min-h-[3rem] w-full resize-none rounded-2xl border border-input bg-background px-5 py-3 pr-14 text-[15px] shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary transition-opacity",
                    isSubmitting && "opacity-60 cursor-not-allowed"
                  )}
                  placeholder={t("assessment.input.placeholder")}
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (!isInputLocked) {
                        void handleSend();
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => void handleSend()}
                  disabled={isInputLocked}
                  className={cn(
                    "absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95",
                    !inputValue.trim() && "opacity-60 hover:opacity-90"
                  )}
                  aria-label="Send message"
                >
                  {isSubmitting ? (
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
                disabled={isInputLocked}
                onClick={() => {
                  if (isInputLocked) return;
                  setInputValue(t("assessment.preferNotToAnswer"));
                  setTimeout(() => void handleSend(), 50);
                }}
                className={cn(
                  "text-xs text-muted-foreground underline underline-offset-4 transition-colors",
                  isInputLocked ? "opacity-40 cursor-not-allowed" : "hover:text-foreground"
                )}
              >
                {t("assessment.preferNotToAnswer")}
              </button>
            </div>
          </div>
        </Card>
      </div>
    </StudentLayout>
>>>>>>> Stashed changes
  );
}
