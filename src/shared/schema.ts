export const CATEGORY_CODES = ["DS", "ENG", "PM", "QA", "ML", "DATA", "SEC"] as const;

export type CategoryCode = (typeof CATEGORY_CODES)[number];

export const SKILL_SET_TAXONOMY = [
  { skill_name: "System Design", category_code: "ENG", default_level: 3 },
  { skill_name: "Cloud Deployment", category_code: "ENG", default_level: 2 },
  { skill_name: "Leadership", category_code: "PM", default_level: 2 },
  { skill_name: "Data Modeling", category_code: "DATA", default_level: 3 },
  { skill_name: "Testing Strategy", category_code: "QA", default_level: 2 },
] as const;

export interface ExtractedSkill {
  skill_id: string;
  skill_name: string;
  category_code: CategoryCode;
  proficiency_level: number;
  source: "resume" | "jd" | "profile";
  confidence?: number;
}

export type JDSkillList = ExtractedSkill[];
export type ResumeSkillList = ExtractedSkill[];

export interface CandidateProfile {
  candidate_id: string;
  full_name: string;
  current_role?: string;
  experience_years?: number;
  skills: ExtractedSkill[];
  category_code?: CategoryCode;
  summary?: string;
}

export interface SkillsetGapEntry {
  skill_name: string;
  category_code: CategoryCode;
  required_level: number;
  candidate_level: number;
  gap_score: number;
  severity: "low" | "medium" | "high";
  recommendation: string;
}

export interface TalentCheckResult {
  candidate_id: string;
  company_id: string;
  readiness_score: number;
  skill_gaps: SkillsetGapEntry[];
  recommendations: string[];
  generated_at: string;
}

export interface SkillMatchResult {
  candidate_id: string;
  company_id: string;
  matched_skills: ExtractedSkill[];
  gaps: SkillsetGapEntry[];
  match_score: number;
}
