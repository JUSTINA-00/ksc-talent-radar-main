// ---------------------------------------------------------------------------
// Skill Matching module
//
// Compares a candidate's skill list against ONE specific JD's extracted
// skill list (the output of the JD Analytics module) and returns a score
// plus matched/missing skills.
//
// Shapes below follow the team's shared data contract (see helper.md).
// If JD Analytics / Resume Parsing / Profile Builder land with slightly
// different field names, adjust the types here — this file is the single
// place the rest of the UI depends on.
// ---------------------------------------------------------------------------

export const CATEGORY_CODES = [
  "COD", // Coding
  "DSA", // Data Structures & Algorithms
  "OOD", // Object-Oriented Design
  "APTI", // Aptitude
  "COMM", // Communication
  "AI", // AI / GenAI
  "CLOUD", // Cloud
  "SQL", // SQL / Databases
  "SWE", // Software Engineering practices
  "SYSD", // System Design
  "NETW", // Networking
  "OS", // Operating Systems
  "OTHER",
] as const;

export type CategoryCode = (typeof CATEGORY_CODES)[number];

export interface ExtractedSkill {
  skill_name: string;
  category_code: CategoryCode;
  evidence?: string;
  confidence?: "high" | "medium" | "low";
}

export interface JDSkillList {
  source_type: "jd";
  source_file: string;
  company: string;
  role: string;
  skills: ExtractedSkill[];
}

export interface CandidateSkillProfile {
  name: string;
  skills: ExtractedSkill[];
}

export interface SkillMatchResult {
  jd_source_file: string;
  match_score: number; // 0-100
  matched_skills: MatchedSkill[];
  missing_skills: ExtractedSkill[];
}

export interface MatchedSkill {
  jd_skill: string;
  candidate_skill: string;
  category_code: CategoryCode;
  similarity: number; // 0-1
}

// ---------------------------------------------------------------------------
// Normalization + fuzzy matching
//
// Exact match wins first. If nothing exact hits, fall back to a bigram
// (Dice coefficient) similarity check so "ReactJS" ~= "React" and
// "Postgres" ~= "PostgreSQL" still count. Swap this for an LLM-based
// similarity check later if there's time — this keeps things dependency-free
// for the hackathon.
// ---------------------------------------------------------------------------

const SYNONYMS: Record<string, string> = {
  js: "javascript",
  reactjs: "react",
  ts: "typescript",
  postgres: "postgresql",
  py: "python",
  ml: "machine learning",
  ai: "artificial intelligence",
  genai: "generative ai",
  k8s: "kubernetes",
  aws: "amazon web services",
  gcp: "google cloud platform",
  oop: "object oriented programming",
  dsa: "data structures and algorithms",
  db: "database",
  ci_cd: "continuous integration continuous deployment",
};

function normalize(skillName: string): string {
  const cleaned = skillName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9+.# ]/g, "")
    .replace(/\s+/g, " ");
  return SYNONYMS[cleaned.replace(/\s+/g, "_")] ?? SYNONYMS[cleaned] ?? cleaned;
}

function bigrams(s: string): Set<string> {
  const clean = s.replace(/\s+/g, "");
  const grams = new Set<string>();
  for (let i = 0; i < clean.length - 1; i++) grams.add(clean.slice(i, i + 2));
  return grams;
}

function similarity(a: string, b: string): number {
  if (a === b) return 1;
  if (!a || !b) return 0;
  const ga = bigrams(a);
  const gb = bigrams(b);
  if (ga.size === 0 || gb.size === 0) return 0;
  let overlap = 0;
  for (const g of ga) if (gb.has(g)) overlap++;
  return (2 * overlap) / (ga.size + gb.size);
}

const MATCH_THRESHOLD = 0.6;
// Slightly looser threshold when the candidate and requirement share a
// category code — e.g. "REST APIs" vs "API design" both tagged SWE.
const SAME_CATEGORY_THRESHOLD = 0.45;

export function matchSkills(
  candidateSkills: ExtractedSkill[],
  jd: JDSkillList,
): SkillMatchResult {
  const candidateNorm = candidateSkills.map((s) => ({
    ...s,
    norm: normalize(s.skill_name),
  }));

  const matched: MatchedSkill[] = [];
  const missing: ExtractedSkill[] = [];

  for (const requirement of jd.skills) {
    const reqNorm = normalize(requirement.skill_name);
    let best: { candidate: (typeof candidateNorm)[number]; score: number } | null = null;

    for (const candidate of candidateNorm) {
      const sim = similarity(candidate.norm, reqNorm);
      const threshold =
        candidate.category_code === requirement.category_code
          ? SAME_CATEGORY_THRESHOLD
          : MATCH_THRESHOLD;
      if (sim >= threshold && (!best || sim > best.score)) {
        best = { candidate, score: sim };
      }
    }

    if (best) {
      matched.push({
        jd_skill: requirement.skill_name,
        candidate_skill: best.candidate.skill_name,
        category_code: requirement.category_code,
        similarity: Math.round(best.score * 100) / 100,
      });
    } else {
      missing.push(requirement);
    }
  }

  const matchScore =
    jd.skills.length === 0
      ? 0
      : Math.round((matched.length / jd.skills.length) * 100);

  return {
    jd_source_file: jd.source_file,
    match_score: matchScore,
    matched_skills: matched,
    missing_skills: missing,
  };
}

// Group missing/matched skills by category — handy for the UI to render
// per-category sections instead of one long flat list.
export function groupByCategory<T extends { category_code: CategoryCode }>(
  items: T[],
): Record<CategoryCode, T[]> {
  const out = {} as Record<CategoryCode, T[]>;
  for (const item of items) {
    if (!out[item.category_code]) out[item.category_code] = [];
    out[item.category_code].push(item);
  }
  return out;
}
