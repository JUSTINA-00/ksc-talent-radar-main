"""
Row 8 — Resume skill extraction.

Pipeline: raw resume text -> local LLM (Ollama) -> validated ResumeSkillList
matching schema.ts exactly.
"""

import json
from pathlib import Path

from extract_text import extract_text
from llm_client import call_llm, LLMCallError
from schema import LLMResumeExtraction, ResumeSkillList, CATEGORY_DESCRIPTIONS

CATEGORY_LIST_TEXT = "\n".join(f"- {code}: {desc}" for code, desc in CATEGORY_DESCRIPTIONS.items())

SYSTEM_PROMPT = f"""You are extracting structured skill data from a resume for a technical
recruiting tool. Map every skill, technology, or competency you find onto ONE of these
category codes — do not invent new codes, use OTHER if nothing fits:

{CATEGORY_LIST_TEXT}

Rules:
- Only extract skills that have real evidence in the resume text (a project, a listed
  skill, a tool used, a course, etc). Don't infer skills that aren't mentioned.
- For each skill, include a short "evidence" string: the phrase or line that justifies it.
- Set "confidence" to "high" if explicitly stated (e.g. a skills list), "medium" if
  implied by a project/experience description, "low" if it's a weak or indirect signal.
- candidate_name, education, projects, and experience are best-effort — leave them out
  (null / empty) if the resume format doesn't make them clear, don't guess.
"""


def build_prompt(resume_text: str) -> str:
    return f"Resume text:\n\n{resume_text}\n\nExtract the structured data now."


def extract_resume_skills(file_path: str) -> ResumeSkillList:
    raw_text = extract_text(file_path)
    if not raw_text.strip():
        raise ValueError(f"No text could be extracted from {file_path} — is it a scanned image PDF?")

    prompt = build_prompt(raw_text)

    try:
        llm_output = call_llm(prompt, response_model=LLMResumeExtraction, system=SYSTEM_PROMPT)
    except LLMCallError as e:
        raise RuntimeError(str(e))

    # Assemble the final shape exactly matching schema.ts's ResumeSkillList.
    result = ResumeSkillList(
        source_type="resume",
        source_file=Path(file_path).name,
        candidate_name=llm_output.candidate_name,
        skills=llm_output.skills,
        education=llm_output.education,
        projects=llm_output.projects,
        experience=llm_output.experience,
    )
    return result


if __name__ == "__main__":
    import sys

    if len(sys.argv) != 2:
        print("Usage: python extract_skills.py <path_to_resume.pdf_or_docx>")
        sys.exit(1)

    result = extract_resume_skills(sys.argv[1])
    print(json.dumps(result.model_dump(), indent=2))
