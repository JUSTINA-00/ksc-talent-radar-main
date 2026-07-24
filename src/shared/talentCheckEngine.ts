import {
  CATEGORY_CODES,
  type CandidateProfile,
  type CategoryCode,
  type SkillsetGapEntry,
  type TalentCheckResult,
} from "@/shared/schema";
import type { CompanySkillsetSnapshot } from "@/shared/companySkillsetSnapshot";

function deriveCandidateLevel(candidate: CandidateProfile, category: CategoryCode): number {
  const matchingSkills = candidate.skills.filter((skill) => skill.category_code === category);

  if (matchingSkills.length === 0) {
    return 0;
  }

  const averageLevel =
    matchingSkills.reduce((sum, skill) => sum + skill.proficiency_level, 0) / matchingSkills.length;

  return Math.round(averageLevel);
}

function deriveSeverity(gapScore: number): SkillsetGapEntry["severity"] {
  if (gapScore >= 40) {
    return "high";
  }

  if (gapScore >= 20) {
    return "medium";
  }

  return "low";
}

export function evaluateTalentCheck(
  candidate: CandidateProfile,
  companySnapshot: CompanySkillsetSnapshot,
  companyId: string,
): TalentCheckResult {
  const skillGaps: SkillsetGapEntry[] = CATEGORY_CODES.map((category) => {
    const requiredLevel = companySnapshot[category];
    const candidateLevel = deriveCandidateLevel(candidate, category);
    const gapScore = Math.max(0, requiredLevel - candidateLevel) * 10;

    return {
      skill_name: category,
      category_code: category,
      required_level: requiredLevel,
      candidate_level: candidateLevel,
      gap_score: gapScore,
      severity: deriveSeverity(gapScore),
      recommendation: gapScore > 0
        ? `Strengthen ${category} capabilities to reach the required level.`
        : `Maintain ${category} proficiency at the current level.`,
    };
  });

  const totalGapScore = skillGaps.reduce((sum, entry) => sum + entry.gap_score, 0);
  const readinessScore = Math.max(0, Math.min(100, Math.round(100 - totalGapScore / CATEGORY_CODES.length)));

  return {
    candidate_id: candidate.candidate_id,
    company_id: companyId,
    readiness_score: readinessScore,
    skill_gaps: skillGaps,
    recommendations: skillGaps
      .filter((entry) => entry.gap_score > 0)
      .map((entry) => entry.recommendation),
    generated_at: new Date().toISOString(),
  };
}
