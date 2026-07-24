import type { CandidateSkillProfile } from "@/lib/skillMatching";

// Stand-ins for Profile Builder / Resume Parsing output. Replace with the
// real candidate profile once those modules are wired in — same shape,
// so skill-match.tsx doesn't need to change.

export const SAMPLE_CANDIDATES: CandidateSkillProfile[] = [
  {
    name: "Systems-leaning generalist",
    skills: [
      { skill_name: "DSA", category_code: "DSA", confidence: "high" },
      { skill_name: "OOP", category_code: "OOD", confidence: "high" },
      { skill_name: "Operating Systems", category_code: "OS", confidence: "high" },
      { skill_name: "Networking", category_code: "NETW", confidence: "medium" },
      { skill_name: "Java", category_code: "COD", confidence: "medium" },
      { skill_name: "System Design", category_code: "SYSD", confidence: "medium" },
    ],
  },
  {
    name: "Data-leaning analyst",
    skills: [
      { skill_name: "SQL", category_code: "SQL", confidence: "high" },
      { skill_name: "Python", category_code: "COD", confidence: "high" },
      { skill_name: "Statistics", category_code: "APTI", confidence: "high" },
      { skill_name: "Data Visualization", category_code: "COMM", confidence: "medium" },
      { skill_name: "Machine Learning", category_code: "AI", confidence: "medium" },
    ],
  },
  {
    name: "Entry-level support-oriented",
    skills: [
      { skill_name: "SQL basics", category_code: "SQL", confidence: "medium" },
      { skill_name: "Communication", category_code: "COMM", confidence: "high" },
      { skill_name: "Aptitude", category_code: "APTI", confidence: "medium" },
      { skill_name: "Networking basics", category_code: "NETW", confidence: "low" },
    ],
  },
  {
    name: "Strong all-rounder",
    skills: [
      { skill_name: "DSA", category_code: "DSA", confidence: "high" },
      { skill_name: "System Design", category_code: "SYSD", confidence: "high" },
      { skill_name: "Python", category_code: "COD", confidence: "high" },
      { skill_name: "SQL", category_code: "SQL", confidence: "high" },
      { skill_name: "Cloud", category_code: "CLOUD", confidence: "medium" },
      { skill_name: "Communication", category_code: "COMM", confidence: "medium" },
      { skill_name: "OOP", category_code: "OOD", confidence: "high" },
    ],
  },
];
