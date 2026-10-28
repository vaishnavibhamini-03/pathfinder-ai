import type { AuthUser } from "./authService";
import type { Language } from "@/translations";

export type EmploymentPreference = "wage" | "self" | "both" | "undecided" | "";

export type StudentProfile = {
  full_name: string;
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
  assessment_status?: string;
  skills?: string[];
  interests?: string[];
};

const API_URL = (import.meta.env as Record<string, string>)['VITE_API_URL'] || 'http://127.0.0.1:8000';

export function createProfile(user: AuthUser, language: Language): StudentProfile {
  return {
    full_name: user.full_name,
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
    skills: [],
    interests: []
  };
}

export async function getProfile(user: AuthUser, language: Language): Promise<StudentProfile> {
  try {
    const res = await fetch(`${API_URL}/api/profile/${user.id}`);
    if (!res.ok) {
      if (res.status === 404) return createProfile(user, language);
      throw new Error('Failed to fetch');
    }
    const data = await res.json();
    return { ...createProfile(user, language), ...data };
  } catch (err) {
    console.error(err);
    return createProfile(user, language);
  }
}

export async function saveProfile(userId: string, profile: StudentProfile): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/api/profile/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
    return res.ok;
  } catch (err) {
    console.error(err);
    return false;
  }
}
