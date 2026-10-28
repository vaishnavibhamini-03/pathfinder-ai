import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, GraduationCap, Heart, User, Wrench, BriefcaseBusiness } from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { createProfile, getProfile, saveProfile, type StudentProfile } from "@/services/profileService";
import { getAssessment } from "@/services/assessmentService";
import {
  loadUserSkills,
  saveUserSkills,
  updateSkillConfirmation,
} from "@/services/skillPersistenceService";
import { extractSkillsFromAssessment } from "@/services/skillNormalizationService";
import { SkillMappingReview } from "@/components/skills/SkillMappingReview";
import type { MappedSkillRecord } from "@/types/skills";
import type { TranslationKey } from "@/translations";
import { StudentLayout } from "@/components/student/StudentLayout";

const inputClass =
  "min-h-12 w-full rounded-lg bg-background px-4 py-3 text-[15px] ring-1 ring-input placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

type Field = { key: keyof StudentProfile; label: TranslationKey; multiline?: boolean; readOnly?: boolean };
type Section = { title: TranslationKey; icon: typeof User; fields: Field[] };

const sections: Section[] = [
  {
    title: "profile.personal",
    icon: User,
    fields: [
      { key: "full_name", label: "profile.fullName" },
      { key: "identifier", label: "profile.identifier", readOnly: true },
      { key: "preferred_language", label: "profile.preferredLanguage" },
    ],
  },
  {
    title: "profile.education",
    icon: GraduationCap,
    fields: [
      { key: "highest_education", label: "profile.highestEducation" },
      { key: "qualification", label: "profile.qualification" },
      { key: "additional_education", label: "profile.additionalEducation", multiline: true },
    ],
  },
  {
    title: "profile.skills",
    icon: Wrench,
    fields: [
      { key: "existing_skills", label: "profile.existingSkills", multiline: true },
      { key: "technical_skills", label: "profile.technicalSkills", multiline: true },
      { key: "vocational_skills", label: "profile.vocationalSkills", multiline: true },
    ],
  },
  {
    title: "profile.experience",
    icon: BriefcaseBusiness,
    fields: [
      { key: "work_experience", label: "profile.workExperience", multiline: true },
      { key: "traditional_occupation", label: "profile.traditionalOccupation" },
      { key: "current_livelihood", label: "profile.currentLivelihood" },
    ],
  },
  {
    title: "profile.interests",
    icon: Heart,
    fields: [
      { key: "areas_of_interest", label: "profile.areasOfInterest", multiline: true },
      { key: "career_interests", label: "profile.careerInterests", multiline: true },
    ],
  },
];

export function ProfilePage() {
  const { user } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [mappedSkills, setMappedSkills] = useState<MappedSkillRecord[]>([]);
  const [notice, setNotice] = useState<"success" | "error" | null>(null);
  const [nameError, setNameError] = useState(false);

<<<<<<< Updated upstream
  useEffect(() => {
    if (!user) return;
    setProfile(getProfile(user, language));

    // Load normalized skills from persistence or extract from assessment
    void (async () => {
      const res = await loadUserSkills(user.id);
      if (res.skills && res.skills.length > 0) {
        setMappedSkills(res.skills);
      } else {
        const assessment = getAssessment(user.id);
        const extracted = extractSkillsFromAssessment({
          userId: user.id,
          assessment,
          language,
        });
        if (extracted.skills.length > 0) {
          setMappedSkills(extracted.skills);
          await saveUserSkills(user.id, extracted.skills);
        }
      }
    })();
  }, [user, language]);

  if (!user || !profile) return null;

  function update<K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) {
    setProfile((current) => (current ? { ...current, [key]: value } : current));
    setNotice(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!profile || !user) return;
    const invalid = profile.full_name.trim().length < 2;
    setNameError(invalid);
    if (invalid) return;

    const ok = saveProfile(user.id, { ...profile, full_name: profile.full_name.trim() });
    setNotice(ok ? "success" : "error");
    if (ok) setLanguage(profile.preferred_language);
  }

  const handleConfirmSkill = async (skillId: string) => {
    if (!user) return;
    const res = await updateSkillConfirmation(user.id, skillId, "confirmed");
    if (res.ok && res.updatedSkill) {
      setMappedSkills((prev) =>
        prev.map((s) => (s.skill_id === skillId ? res.updatedSkill! : s))
      );
    }
  };

  const handleRejectSkill = async (skillId: string) => {
    if (!user) return;
    const res = await updateSkillConfirmation(user.id, skillId, "rejected");
    if (res.ok) {
      setMappedSkills((prev) => prev.filter((s) => s.skill_id !== skillId));
    }
  };

  const handleAddSkill = async (newSkill: MappedSkillRecord) => {
    if (!user) return;
    const updated = [newSkill, ...mappedSkills.filter((s) => s.skill_id !== newSkill.skill_id)];
    setMappedSkills(updated);
    await saveUserSkills(user.id, updated);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10 space-y-8">
      <header>
        <p className="text-sm font-semibold text-accent">{t("profile.eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("profile.title")}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{t("profile.subtitle")}</p>
      </header>

      {/* Module 7: Normalized Skill Profile Review Section */}
      <SkillMappingReview
        skills={mappedSkills}
        onConfirmSkill={handleConfirmSkill}
        onRejectSkill={handleRejectSkill}
        onAddSkill={handleAddSkill}
        userId={user.id}
      />

      <form onSubmit={submit} className="grid gap-6">
        {sections.map(({ title, icon: Icon, fields }) => (
          <Card key={title} as="section" className="rounded-lg p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="text-xl font-semibold">{t(title)}</h2>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {fields.map((field) => (
                <label
                  key={field.key}
                  className={field.multiline ? "grid gap-2 sm:col-span-2" : "grid gap-2"}
                >
                  <span className="text-sm font-medium">{t(field.label)}</span>
                  {field.key === "preferred_language" ? (
                    <select
                      className={inputClass}
                      value={profile.preferred_language}
                      onChange={(e) => update("preferred_language", e.target.value as "en" | "te")}
                    >
                      <option value="en">English</option>
                      <option value="te">తెలుగు</option>
                    </select>
                  ) : field.multiline ? (
                    <textarea
                      rows={3}
                      className={inputClass}
                      value={String(profile[field.key])}
                      onChange={(e) => update(field.key, e.target.value)}
                      placeholder={t("common.notProvided")}
                    />
                  ) : (
                    <input
                      className={inputClass}
                      value={String(profile[field.key])}
                      onChange={(e) => update(field.key, e.target.value)}
                      readOnly={field.readOnly}
                      aria-invalid={field.key === "full_name" && nameError}
                    />
                  )}
                  {field.key === "full_name" && nameError ? (
                    <span className="text-sm text-destructive">{t("err.name.required")}</span>
                  ) : null}
                </label>
              ))}
            </div>
          </Card>
        ))}

        <Card as="section" className="rounded-lg p-5 sm:p-6">
          <h2 className="text-xl font-semibold">{t("profile.employmentPreference")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(["wage", "self", "both", "undecided"] as const).map((option) => (
              <label
                key={option}
                className="flex min-h-12 items-center gap-3 rounded-lg bg-background px-4 ring-1 ring-input cursor-pointer"
              >
                <input
                  type="radio"
                  name="employment"
                  value={option}
                  checked={profile.employment_preference === option}
                  onChange={() => update("employment_preference", option)}
                  className="size-4 accent-primary"
                />
                <span>{t(`profile.employment.${option}` as TranslationKey)}</span>
              </label>
            ))}
          </div>
        </Card>

        <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-lg bg-card p-4 shadow-lg ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
          <div aria-live="polite" className="text-sm">
            {notice === "success" ? (
              <span className="inline-flex items-center gap-2 text-primary">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                {t("profile.saved")}
              </span>
            ) : notice === "error" ? (
              <span className="text-destructive">{t("profile.saveError")}</span>
            ) : null}
          </div>
          <Button type="submit" size="lg">
            {t("profile.save")}
          </Button>
        </div>
      </form>
    </div>
  );
=======
  useEffect(() => { 
    if (user) {
      getProfile(user, language).then(setProfile).catch(e => console.error(e));
    }
  }, [user]);
  if (!user || !profile) return null;

  function update<K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) { setProfile((current) => current ? { ...current, [key]: value } : current); setNotice(null); }
  async function submit(event: FormEvent) { 
    event.preventDefault(); 
    const invalid = profile.full_name.trim().length < 2; 
    setNameError(invalid); 
    if (invalid) return; 
    const ok = await saveProfile(user.id, { ...profile, full_name: profile.full_name.trim() }); 
    setNotice(ok ? "success" : "error"); 
    if (ok) setLanguage(profile.preferred_language); 
  }

  return <StudentLayout><div className="mx-auto max-w-5xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10"><header><p className="text-sm font-semibold text-accent">{t("profile.eyebrow")}</p><h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("profile.title")}</h1><p className="mt-3 max-w-2xl text-muted-foreground">{t("profile.subtitle")}</p></header><form onSubmit={submit} className="mt-8 grid gap-6">{sections.map(({ title, icon: Icon, fields }) => <Card key={title} as="section" className="rounded-lg p-5 sm:p-6"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" aria-hidden="true" /></span><h2 className="text-xl font-semibold">{t(title)}</h2></div><div className="mt-6 grid gap-5 sm:grid-cols-2">{fields.map((field) => <label key={field.key} className={field.multiline ? "grid gap-2 sm:col-span-2" : "grid gap-2"}><span className="text-sm font-medium">{t(field.label)}</span>{field.key === "preferred_language" ? <select className={inputClass} value={profile.preferred_language} onChange={(e) => update("preferred_language", e.target.value as "en" | "te")}><option value="en">English</option><option value="te">తెలుగు</option></select> : field.multiline ? <textarea rows={3} className={inputClass} value={String(profile[field.key])} onChange={(e) => update(field.key, e.target.value)} placeholder={t("common.notProvided")} /> : <input className={inputClass} value={String(profile[field.key])} onChange={(e) => update(field.key, e.target.value)} readOnly={field.readOnly} aria-invalid={field.key === "full_name" && nameError} />}{field.key === "full_name" && nameError ? <span className="text-sm text-destructive">{t("err.name.required")}</span> : null}</label>)}</div></Card>)}<Card as="section" className="rounded-lg p-5 sm:p-6"><h2 className="text-xl font-semibold">{t("profile.employmentPreference")}</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{(["wage", "self", "both", "undecided"] as const).map((option) => <label key={option} className="flex min-h-12 items-center gap-3 rounded-lg bg-background px-4 ring-1 ring-input"><input type="radio" name="employment" value={option} checked={profile.employment_preference === option} onChange={() => update("employment_preference", option)} className="size-4 accent-primary" /><span>{t(`profile.employment.${option}`)}</span></label>)}</div></Card><div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-lg bg-card p-4 shadow-lg ring-1 ring-border sm:flex-row sm:items-center sm:justify-between"><div aria-live="polite" className="text-sm">{notice === "success" ? <span className="inline-flex items-center gap-2 text-primary"><CheckCircle2 className="size-4" aria-hidden="true" />{t("profile.saved")}</span> : notice === "error" ? <span className="text-destructive">{t("profile.saveError")}</span> : null}</div><Button type="submit" size="lg">{t("profile.save")}</Button></div></form></div></StudentLayout>;
>>>>>>> Stashed changes
}
