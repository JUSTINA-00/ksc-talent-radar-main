# RADIX Talent Match

A small, end-to-end tool that helps a candidate understand how ready they actually are for a specific job — built on the existing RADIX 12-skillset framework and 163-parameter research data.

> Built by 5 people, each owning one module, integrated into a single working flow.

---

## 1. What We're Building

A candidate should be able to:

1. Upload a **JD** and see what skills it actually requires
2. Upload a **resume** and see what skills it shows
3. Build a **full profile** (skills, hackathons, certs, preferred roles)
4. Hit **Talent Check** → see how they stack up against a company's bar, across all 12 skillsets
5. Hit **Skill Match** → see exactly how well they match one specific JD, with a score and gap list

Five modules, five owners, one integration.

---

## 2. Team & Modules

| # | Module | Owner | Uses LLM/LangChain? |
|---|--------|-------|----------------------|
| 1 | JD Analytics | _assign_ | Yes — extraction |
| 2 | Resume Parsing | _assign_ | Yes — extraction |
| 3 | Profile Builder | _assign_ | No — plain form + save/load |
| 4 | Talent Check | _assign_ | No — scoring logic |
| 5 | Skill Matching | _assign_ | Optional — fuzzy match |

Fill in names before Phase 1 planning ends. Everyone should read **all five** module specs below, not just their own — you're building both ends of a handoff.

---

## 3. Repo Structure

Adjust this to match the existing project (12-skillset framework / 163-param data) — this is a suggested layout, not a mandate.

```
radix-talent-match/
├── README.md
├── data/
│   ├── sample_jds/                     # 6 JDs (Google, Microsoft, Oracle FSS)
│   ├── sample_resumes/                 # 4 sample resumes
│   └── talent_check_company_skillsets.json
├── shared/
│   ├── schema.py                       # or schema.json — the data contract, locked by team
│   └── constants.py                    # 12 skill category codes
├── modules/
│   ├── jd_analytics/
│   ├── resume_parsing/
│   ├── profile_builder/
│   ├── talent_check/
│   └── skill_matching/
├── frontend/                           # React app, matches RADIX portal stack
├── integration/
│   └── pipeline.py                     # wires all 5 modules into one flow
└── requirements.txt
```

Each module owner works **inside their own `modules/<name>/` folder** during Phase 2 — this keeps merge conflicts near zero until Integration.

---

## 4. The Shared Data Contract

Lock this in during Phase 1 (max ~15 min of discussion — don't burn Phase 2 time on it). Put the agreed version in `shared/schema.py` or `shared/schema.json` and have everyone build against that file, not their memory of this README.

**A single skill:**
```json
{
  "skill_name": "...",
  "category_code": "DSA|COD|OOD|APTI|COMM|AI|CLOUD|SQL|SWE|SYSD|NETW|OS|OTHER",
  "evidence": "short quote or reason",
  "confidence": "high|medium|low"
}
```

**Output of JD Analytics / Resume Parsing:**
```json
{
  "source_type": "jd|resume",
  "source_file": "...",
  "company": "...",
  "role": "...",
  "skills": [ "<skill>", "..." ]
}
```

**Output of Profile Builder:**
```json
{
  "name": "...",
  "email": "...",
  "education": "...",
  "skills": [ "<skill>", "..." ],
  "hackathons": [],
  "internships": [],
  "certifications": [],
  "preferred_roles": [],
  "cv_file": "..."
}
```

**Output of Talent Check:**
```json
{
  "company": "...",
  "skillset_gap": [
    { "category_code": "...", "required_level": 1, "candidate_level": 1, "gap": true }
  ],
  "readiness_score": 0
}
```

**Output of Skill Matching:**
```json
{
  "jd_source_file": "...",
  "match_score": 0,
  "matched_skills": [],
  "missing_skills": []
}
```

The 12 skill categories: **Coding (COD), DSA, OOD, Aptitude (APTI), Communication (COMM), AI, Cloud (CLOUD), SQL, SWE, System Design (SYSD), Networking (NETW), OS.**

---

## 5. Module Specs (quick reference)

### 1 · JD Analytics
- **In:** JD (PDF/DOCX) → **Out:** structured skill list (contract above)
- Feed JD text to an LLM, prompt it to map requirements onto the 12 categories + named tech
- Skill signal is concentrated in "Key Responsibilities" / "What We're Looking For" — start there
- Keyword-matching alone will miss a lot; JDs are natural prose

### 2 · Resume Parsing
- **In:** Resume (PDF/DOCX) → **Out:** structured skill list + education/projects/experience where reliable
- Same LLM-extraction pattern as JD Analytics, applied to a messier, less standardized document
- Talk to the JD Analytics owner — you may be able to share extraction code, not just the format

### 3 · Profile Builder
- **In:** manual form entry, ideally pre-filled from Resume Parsing output → **Out:** saved candidate profile (JSON)
- Mostly plain coding: form + validation + save/load. LangChain not required.
- **Everyone else depends on this** — get a save/load loop working early, even with dummy data, so Talent Check and Skill Matching aren't blocked

### 4 · Talent Check
- **In:** saved profile + selected company → **Out:** readiness score + per-skillset gap breakdown
- Plain comparison/scoring logic against `talent_check_company_skillsets.json`
- **Decide early** what "ready" means numerically (threshold vs weighted score) — this is a design decision, not an implementation detail

### 5 · Skill Matching
- **In:** profile/resume + one JD skill list (from Module 1) → **Out:** match score + matched/missing skills
- Comparison has real fuzziness — same skill described differently across documents
- Use LLM/similarity matching if time allows, exact/fuzzy string matching if not
- Prioritize the **gap list** over the raw score — it's more useful

---

## 6. The Day: Four Phases

| Time | Phase | What Happens |
|---|---|---|
| 1 hr | Planning & Integration prep | Read this README + JD/resume pack together. Lock the data contract. Everyone leaves knowing exactly what they're building. |
| 2 hr | Development | Heads down, solo, in your `modules/<name>/` folder. Test against sample JDs/resumes as you go. |
| 1 hr | Break | Lunch. |
| 1.5 hr | Integration | Wire all 5 pieces into `integration/pipeline.py`: JD → parse resume → build/update profile → Talent Check → Skill Match. Budget the first 15 min for things not running together. |
| TBD | Presentation | Live walkthrough of the integrated tool, not a slide deck. |

---

## 7. Tech Stack

- **Python** throughout
- **LangChain/LLM** where it genuinely helps: JD Analytics, Resume Parsing, fuzzy part of Skill Matching
- **Plain code** where it's simpler/more reliable: Profile Builder's form, Talent Check's scoring
- **Frontend:** React (matches RADIX portal stack)
- **Storage:** Supabase / local JSON for the hackathon

---

## 8. Git Workflow

### One-time setup (each person, once)
```bash
# Clone the repo
git clone https://github.com/<your-org-or-username>/radix-talent-match.git
cd radix-talent-match

# Set your identity if not already configured globally
git config user.name "Your Name"
git config user.email "you@example.com"

# Install dependencies
pip install -r requirements.txt
```

### Daily workflow (Phase 2 — solo development)
```bash
# Always start from the latest main
git checkout main
git pull origin main

# Create your own feature branch — one per module
git checkout -b feature/jd-analytics        # example: swap for your module name
# e.g. feature/resume-parsing, feature/profile-builder,
#      feature/talent-check, feature/skill-matching

# Work inside modules/<your_module>/ only, to avoid conflicts

# Stage and commit as you go (small, frequent commits)
git add modules/jd_analytics/
git commit -m "JD analytics: LLM extraction of skills from Key Responsibilities"

# Push your branch to GitHub
git push -u origin feature/jd-analytics
```

### Opening a Pull Request
1. Go to the repo on GitHub → you'll see a prompt to open a PR for your just-pushed branch
2. Base: `main` ← Compare: `feature/jd-analytics`
3. Add a short description of what your module outputs and how to test it
4. Request a review from at least one teammate (ideally the one handing off to/from you)

### Merging
```bash
# After PR is approved (or self-merge if solo hackathon and time-boxed)
git checkout main
git pull origin main
git merge feature/jd-analytics
git push origin main
```

### Integration phase (Phase 3 — whole team)
```bash
# Everyone pulls the latest main with all 5 merged modules
git checkout main
git pull origin main

# Create a shared integration branch
git checkout -b integration/pipeline

# Work together in integration/pipeline.py, commit frequently
git add integration/pipeline.py
git commit -m "Wire JD Analytics -> Resume Parsing -> Profile -> Talent Check -> Skill Match"
git push -u origin integration/pipeline

# Merge back to main once the end-to-end flow runs
git checkout main
git merge integration/pipeline
git push origin main
```

### If you hit a merge conflict
```bash
git status                  # see which files conflict
# open the file, resolve the <<<<<<< / ======= / >>>>>>> markers
git add <resolved-file>
git commit
```

### Useful commands to keep handy
```bash
git status                  # what's changed / staged
git log --oneline -10       # recent commit history
git diff                    # unstaged changes
git stash                   # shelve work-in-progress without committing
git stash pop               # bring it back
git checkout -- <file>      # discard local changes to a file
```

---

## 9. Definition of Done

- [ ] All 5 modules run standalone against at least 2 sample JDs/resumes
- [ ] All 5 wired end-to-end for at least one company/JD/candidate combination
- [ ] Talent Check and Skill Matching produce **visibly different** results for different sample candidates (scoring isn't a constant)
- [ ] `shared/schema.py` (or `.json`) matches what every module actually outputs
- [ ] README updated with final owner names and any contract changes made in Phase 1

---

## 10. Test Data

From the companion doc (*Job Descriptions & Sample Candidate Profiles*):
- 3 companies × 2 roles: Google (SWE, Data Scientist), Microsoft (SWE, Data Analyst), Oracle Financial Services Software (Associate SWE, Application Support Analyst) — 6 JDs
- 4 sample resumes: systems-leaning generalist, data-leaning analyst, entry-level support-oriented, strong all-rounder
- `talent_check_company_skillsets.json` — each company's expected level across all 12 skillsets (ask facilitator if missing from starter folder)