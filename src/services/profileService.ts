import type { AuthUser } from "./authService";
import type { Language } from "@/translations";

export type EmploymentPreference = "wage" | "self" | "both" | "undecided" | "";

export type StudentProfile = {
  full_name: string;
  identifier: string;
  preferred_language: Language;
  highest_education: string;
  qualification: string;
  additional_education: string;
  existing_skills: string;
  technical_skills: string;
  vocational_skills: string;
  work_experience: string;
  traditional_occupation: string;
  current_livelihood: string;
  areas_of_interest: string;
  career_interests: string;
  employment_preference: EmploymentPreference;
};

const STORAGE_PREFIX = "lifepath-profile-";

export function createProfile(user: AuthUser, language: Language): StudentProfile {
  return {
    full_name: user.full_name,
    identifier: user.identifier,
    preferred_language: language,
    highest_education: "",
    qualification: "",
    additional_education: "",
    existing_skills: "",
    technical_skills: "",
    vocational_skills: "",
    work_experience: "",
    traditional_occupation: "",
    current_livelihood: "",
    areas_of_interest: "",
    career_interests: "",
    employment_preference: "",
  };
}

export function getProfile(user: AuthUser, language: Language): StudentProfile {
  if (typeof window === "undefined") return createProfile(user, language);
  try {
    const stored = window.localStorage.getItem(`${STORAGE_PREFIX}${user.id}`);
    return stored ? { ...createProfile(user, language), ...(JSON.parse(stored) as Partial<StudentProfile>) } : createProfile(user, language);
  } catch {
    return createProfile(user, language);
  }
}

export function saveProfile(userId: string, profile: StudentProfile): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}
