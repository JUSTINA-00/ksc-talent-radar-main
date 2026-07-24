// ---------------------------------------------------------------------------
// SHARED SCHEMA — the single source of truth for all 5 modules.
//
// Every module (JD Analytics, Resume Parsing, Profile Builder, Talent Check,
// Skill Matching) should import types from this file instead of redefining
// its own. If a module needs a field that isn't here, add it here first and
// tell the team — don't fork the shape locally.
//
// This reflects the REAL skill taxonomy already baked into this repo
// (src/data/seedCompanies.ts / the skill_set_master table), not the generic
// 12-category list from the hackathon doc. One swap from that doc:
// "SWE" -> "GIT" (Git & Version Control), because that's what's actually in
// skill_set_id 11 here. If your team prefers to keep "SWE" as a concept,
// fold it into COD/SYSD instead of inventing a 13th category — Talent Check
// can only score against categories that exist in the DB.
// ---------------------------------------------------------------------------

// ─── 1. The 12-skillset taxonomy ───────────────────────────────────────────

export const CATEGORY_CODES = [
  "DSA",
  "OOD",
  "SQL",
  "CLOUD",
  "OS",
  "NETW",
  "APTI",
  "COMM",
  "COD",
  "SYSD",
  "GIT",
  "AI",
  "OTHER",
] as const;

export type CategoryCode = (typeof CATEGORY_CODES)[number];

// skill_set_id (1-12, as stored in Supabase) <-> category_code (as used by
// LLM extraction prompts in JD Analytics / Resume Parsing) <-> display name.
export const SKILL_SET_TAXONOMY: Array<{
  skill_set_id: number;
  category_code: CategoryCode;
  name: string;
}> = [
  { skill_set_id: 1, category_code: "DSA", name: "Data Structures & Algorithms" },
  { skill_set_id: 2, category_code: "OOD", name: "Object-Oriented Programming" },
  { skill_set_id: 3, category_code: "SQL", name: "SQL & Databases" },
  { skill_set_id: 4, category_code: "CLOUD", name: "Cloud Fundamentals (AWS/Azure)" },
  { skill_set_id: 5, category_code: "OS", name: "Operating Systems" },
  { skill_set_id: 6, category_code: "NETW", name: "Computer Networks" },
  { skill_set_id: 7, category_code: "APTI", name: "Aptitude & Logical Reasoning" },
  { skill_set_id: 8, category_code: "COMM", name: "Communication & Behavioral" },
  { skill_set_id: 9, category_code: "COD", name: "Web Development Basics" },
  { skill_set_id: 10, category_code: "SYSD", name: "System Design (Intro)" },
  { skill_set_id: 11, category_code: "GIT", name: "Git & Version Control" },
  { skill_set_id: 12, category_code: "AI", name: "Generative AI Basics" },
];

const BY_ID = new Map(SKILL_SET_TAXONOMY.map((s) => [s.skill_set_id, s]));
const BY_CODE = new Map(SKILL_SET_TAXONOMY.map((s) => [s.category_code, s]));

export function skillSetIdToCategoryCode(id: number): CategoryCode {
  return BY_ID.get(id)?.category_code ?? "OTHER";
}

export function categoryCodeToSkillSetId(code: CategoryCode): number | null {
  return BY_CODE.get(code)?.skill_set_id ?? null;
}

export function categoryCodeToName(code: CategoryCode): string {
  return BY_CODE.get(code)?.name ?? "Other";
}

// ─── 2. A single extracted or entered skill ────────────────────────────────
// Used by JD Analytics, Resume Parsing, and Profile Builder alike.

export interface ExtractedSkill {
  skill_name: string;
  category_code: CategoryCode;
  evidence?: string; // short quote or reason the LLM pulled this out
  confidence?: "high" | "medium" | "low";
}

// ─── 3. Module 1 — JD Analytics output ─────────────────────────────────────

export interface JDSkillList {
  source_type: "jd";
  source_file: string;
  company: string;
  role: string;
  skills: ExtractedSkill[];
}

// ─── 4. Module 2 — Resume Parsing output ───────────────────────────────────
// Superset of JDSkillList's skill extraction, plus loosely-structured fields
// that are only "reliably" pulled when the resume format allows it.

export interface ResumeSkillList {
  source_type: "resume";
  source_file: string;
  candidate_name?: string;
  skills: ExtractedSkill[];
  education?: string;
  projects?: string[];
  experience?: string[];
}

// ─── 5. Module 3 — Profile Builder output ──────────────────────────────────

export interface Hackathon {
  name: string;
  year?: number;
  result?: string; // e.g. "Winner", "Finalist", "Participant"
}

export interface Certification {
  name: string;
  issuer?: string;
  year?: number;
}

export interface CandidateProfile {
  name: string;
  email: string;
  education?: string;
  skills: ExtractedSkill[];
  hackathons: Hackathon[];
  internships: string[];
  certifications: Certification[];
  preferred_roles: string[];
  cv_file?: string; // filename/path of uploaded CV, if any
}

// ─── 6. Module 4 — Talent Check output ─────────────────────────────────────

export interface SkillsetGapEntry {
  category_code: CategoryCode;
  required_level: number; // 1-10, from the company's skill_levels bar
  candidate_level: number; // 1-10, derived from the candidate's profile
  gap: boolean; // true if candidate_level < required_level
}

export interface TalentCheckResult {
  company: string;
  skillset_gap: SkillsetGapEntry[];
  readiness_score: number; // 0-100
}

// ─── 7. Module 5 — Skill Matching output ───────────────────────────────────

export interface MatchedSkill {
  jd_skill: string;
  candidate_skill: string;
  category_code: CategoryCode;
  similarity: number; // 0-1
}

export interface SkillMatchResult {
  jd_source_file: string;
  match_score: number; // 0-100
  matched_skills: MatchedSkill[];
  missing_skills: ExtractedSkill[];
}
