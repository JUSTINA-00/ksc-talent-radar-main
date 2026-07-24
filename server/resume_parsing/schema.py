"""
Python mirror of the team's shared schema (schema.ts).

Keep this in sync with schema.ts by hand — field names and the
CATEGORY_CODES list must match exactly, since Talent Check and Skill
Matching validate against these same 13 codes.
"""

from typing import List, Optional, Literal
from pydantic import BaseModel, Field

# ─── 1. The 13 category codes (from schema.ts CATEGORY_CODES) ──────────────
# NOTE: "GIT" replaces the generic "SWE" from the hackathon doc — this repo's
# skill_set_master table uses GIT for skill_set_id 11 (Git & Version Control).

CategoryCode = Literal[
    "DSA", "OOD", "SQL", "CLOUD", "OS", "NETW",
    "APTI", "COMM", "COD", "SYSD", "GIT", "AI", "OTHER",
]

CATEGORY_DESCRIPTIONS = {
    "DSA": "Data Structures & Algorithms",
    "OOD": "Object-Oriented Programming",
    "SQL": "SQL & Databases",
    "CLOUD": "Cloud Fundamentals (AWS/Azure)",
    "OS": "Operating Systems",
    "NETW": "Computer Networks",
    "APTI": "Aptitude & Logical Reasoning",
    "COMM": "Communication & Behavioral",
    "COD": "Web Development Basics",
    "SYSD": "System Design (Intro)",
    "GIT": "Git & Version Control",
    "AI": "Generative AI Basics",
    "OTHER": "Anything that doesn't fit the above",
}


# ─── 2. A single extracted skill ───────────────────────────────────────────

class ExtractedSkill(BaseModel):
    skill_name: str
    category_code: CategoryCode
    evidence: Optional[str] = None
    confidence: Optional[Literal["high", "medium", "low"]] = None


# ─── 3. What we ask the LLM to produce (no source_type/source_file yet —
#        those get filled in by our own code, not the model) ──────────────

class LLMResumeExtraction(BaseModel):
    candidate_name: Optional[str] = None
    skills: List[ExtractedSkill] = Field(default_factory=list)
    education: Optional[str] = None
    projects: Optional[List[str]] = None
    experience: Optional[List[str]] = None


# ─── 4. Final Resume Parsing output — matches ResumeSkillList in schema.ts ─

class ResumeSkillList(BaseModel):
    source_type: Literal["resume"] = "resume"
    source_file: str
    candidate_name: Optional[str] = None
    skills: List[ExtractedSkill]
    education: Optional[str] = None
    projects: Optional[List[str]] = None
    experience: Optional[List[str]] = None
