import { z } from "zod";
 
/**
 * The 12 RADIX skillsets, kept in lockstep with `src/data/seedCompanies.ts`
 * (company_skill_levels) and `src/data/skillTopics.ts` (SKILL_TOPICS keys).
 * Talent Check (Role 4) compares a candidate's self-rated level per
 * skill_set_id against a company's required_level for that same id, so
 * Profile Builder stores skills against this list rather than inventing a
 * separate category-code scheme.
 */
export const SKILL_SETS = [
  { skill_set_id: 1, skill_set_name: "Data Structures & Algorithms" },
  { skill_set_id: 2, skill_set_name: "Object-Oriented Programming" },
  { skill_set_id: 3, skill_set_name: "SQL & Databases" },
  { skill_set_id: 4, skill_set_name: "Cloud Fundamentals (AWS/Azure)" },
  { skill_set_id: 5, skill_set_name: "Operating Systems" },
  { skill_set_id: 6, skill_set_name: "Computer Networks" },
  { skill_set_id: 7, skill_set_name: "Aptitude & Logical Reasoning" },
  { skill_set_id: 8, skill_set_name: "Communication & Behavioral" },
  { skill_set_id: 9, skill_set_name: "Web Development Basics" },
  { skill_set_id: 10, skill_set_name: "System Design (Intro)" },
  { skill_set_id: 11, skill_set_name: "Git & Version Control" },
  { skill_set_id: 12, skill_set_name: "Generative AI Basics" },
] as const;
 
export const CONFIDENCE_LEVELS = ["low", "medium", "high"] as const;
 
export interface CandidateSkill {
  skill_set_id: number;
  skill_set_name: string;
  level: number; // 1-10, self-rated, same scale as company_skill_levels.required_level
  confidence: (typeof CONFIDENCE_LEVELS)[number];
}
 
export interface Hackathon {
  title: string;
  description?: string;
}
 
export interface Internship {
  company: string;
  role: string;
  duration?: string;
}
 
export interface CandidateProfile {
  id?: string;
  name: string;
  email: string;
  education?: string;
  skills: CandidateSkill[];
  hackathons: Hackathon[];
  internships: Internship[];
  certifications: string[];
  preferred_roles: string[];
  cv_file_url?: string | null;
  created_at?: string;
  updated_at?: string;
}
 
// --- Validation ------------------------------------------------------------
 
export const skillSchema = z.object({
  skill_set_id: z.number(),
  skill_set_name: z.string(),
  level: z.number().min(1).max(10),
  confidence: z.enum(CONFIDENCE_LEVELS),
});
 
export const profileFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Enter a valid email"),
  education: z.string().trim().optional(),
  skills: z.array(skillSchema).min(1, "Rate at least one skillset"),
  hackathons: z.array(
    z.object({
      title: z.string().trim().min(1, "Title is required"),
      description: z.string().trim().optional(),
    }),
  ),
  internships: z.array(
    z.object({
      company: z.string().trim().min(1, "Company is required"),
      role: z.string().trim().min(1, "Role is required"),
      duration: z.string().trim().optional(),
    }),
  ),
  certifications: z.array(z.string().trim().min(1)),
  preferred_roles: z.array(z.string().trim().min(1)),
});
 
export type ProfileFormValues = z.infer<typeof profileFormSchema>;
 
// --- Row <-> app shape normalizers -----------------------------------------
// Supabase stores skills/hackathons/internships/certifications/preferred_roles
// as jsonb columns. These helpers keep the (de)serialization in one place so
// the rest of the app just works with plain typed objects.
 
export function normalizeCandidateProfile(row: Record<string, unknown>): CandidateProfile {
  return {
    id: row.id as string | undefined,
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    education: (row.education as string) ?? "",
    skills: Array.isArray(row.skills) ? (row.skills as CandidateSkill[]) : [],
    hackathons: Array.isArray(row.hackathons) ? (row.hackathons as Hackathon[]) : [],
    internships: Array.isArray(row.internships) ? (row.internships as Internship[]) : [],
    certifications: Array.isArray(row.certifications) ? (row.certifications as string[]) : [],
    preferred_roles: Array.isArray(row.preferred_roles) ? (row.preferred_roles as string[]) : [],
    cv_file_url: (row.cv_file_url as string) ?? null,
    created_at: row.created_at as string | undefined,
    updated_at: row.updated_at as string | undefined,
  };
}