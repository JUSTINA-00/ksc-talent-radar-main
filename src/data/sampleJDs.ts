import type { JDSkillList } from "@/lib/skillMatching";

// Stand-ins for JD Analytics module output. Replace with the real output
// once that module is wired in (same shape, so no other file needs to
// change) — the JD Analytics owner should overwrite/extend this file or
// point skill-match.tsx at their live output.

export const SAMPLE_JDS: JDSkillList[] = [
  {
    source_type: "jd",
    source_file: "google_software_engineer.pdf",
    company: "Google",
    role: "Software Engineer",
    skills: [
      { skill_name: "Data Structures & Algorithms", category_code: "DSA", confidence: "high" },
      { skill_name: "Distributed Systems", category_code: "SYSD", confidence: "high" },
      { skill_name: "Python", category_code: "COD", confidence: "high" },
      { skill_name: "Object-Oriented Design", category_code: "OOD", confidence: "medium" },
      { skill_name: "SQL", category_code: "SQL", confidence: "medium" },
      { skill_name: "Cloud Infrastructure", category_code: "CLOUD", confidence: "medium" },
      { skill_name: "Communication with cross-functional teams", category_code: "COMM", confidence: "low" },
    ],
  },
  {
    source_type: "jd",
    source_file: "microsoft_data_analyst.pdf",
    company: "Microsoft",
    role: "Data Analyst",
    skills: [
      { skill_name: "SQL", category_code: "SQL", confidence: "high" },
      { skill_name: "Python", category_code: "COD", confidence: "high" },
      { skill_name: "Data Visualization", category_code: "COMM", confidence: "medium" },
      { skill_name: "Statistics", category_code: "APTI", confidence: "medium" },
      { skill_name: "Cloud Data Platforms", category_code: "CLOUD", confidence: "low" },
      { skill_name: "Machine Learning Basics", category_code: "AI", confidence: "low" },
    ],
  },
  {
    source_type: "jd",
    source_file: "oracle_associate_swe.pdf",
    company: "Oracle Financial Services Software",
    role: "Associate Software Engineer",
    skills: [
      { skill_name: "Java", category_code: "COD", confidence: "high" },
      { skill_name: "Object-Oriented Programming", category_code: "OOD", confidence: "high" },
      { skill_name: "SQL", category_code: "SQL", confidence: "high" },
      { skill_name: "Operating Systems fundamentals", category_code: "OS", confidence: "medium" },
      { skill_name: "Networking basics", category_code: "NETW", confidence: "low" },
      { skill_name: "Aptitude & problem solving", category_code: "APTI", confidence: "medium" },
    ],
  },
];
