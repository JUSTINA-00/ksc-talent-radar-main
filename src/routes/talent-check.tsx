import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, BriefcaseBusiness, Sparkles, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ReadinessScoreCard } from "@/components/ReadinessScoreCard";
import { CompanySkillsetSnapshotLoaderImpl } from "@/shared/companySkillsetSnapshot";
import { evaluateTalentCheck } from "@/shared/talentCheckEngine";
import { getCategoryLabel } from "@/shared/categoryLabels";
import type { CandidateProfile, SkillsetGapEntry, TalentCheckResult } from "@/shared/schema";

export const Route = createFileRoute("/talent-check")({
  head: () => ({ meta: [{ title: "Talent Check" }] }),
  component: TalentCheckPage,
});

const companies = [
  { id: "company-acme", name: "Acme Tech" },
  { id: "company-northstar", name: "Northstar Labs" },
  { id: "company-helio", name: "Helio Systems" },
];

const candidateProfiles: CandidateProfile[] = [
  {
    candidate_id: "cand-ava",
    full_name: "Ava Patel",
    current_role: "Senior Frontend Engineer",
    experience_years: 6,
    category_code: "ENG",
    skills: [
      { skill_id: "s1", skill_name: "System Design", category_code: "ENG", proficiency_level: 3, source: "profile" },
      { skill_id: "s2", skill_name: "Cloud Deployment", category_code: "ENG", proficiency_level: 2, source: "profile" },
      { skill_id: "s3", skill_name: "Leadership", category_code: "PM", proficiency_level: 2, source: "profile" },
    ],
  },
  {
    candidate_id: "cand-jordan",
    full_name: "Jordan Kim",
    current_role: "Platform Engineer",
    experience_years: 8,
    category_code: "ENG",
    skills: [
      { skill_id: "s4", skill_name: "System Design", category_code: "ENG", proficiency_level: 4, source: "profile" },
      { skill_id: "s5", skill_name: "Cloud Deployment", category_code: "ENG", proficiency_level: 3, source: "profile" },
      { skill_id: "s6", skill_name: "Leadership", category_code: "PM", proficiency_level: 3, source: "profile" },
    ],
  },
  {
    candidate_id: "cand-mina",
    full_name: "Mina Chen",
    current_role: "Product Engineer",
    experience_years: 5,
    category_code: "ENG",
    skills: [
      { skill_id: "s7", skill_name: "System Design", category_code: "ENG", proficiency_level: 2, source: "profile" },
      { skill_id: "s8", skill_name: "Cloud Deployment", category_code: "ENG", proficiency_level: 2, source: "profile" },
      { skill_id: "s9", skill_name: "Leadership", category_code: "PM", proficiency_level: 1, source: "profile" },
    ],
  },
];

const snapshotLoader = new CompanySkillsetSnapshotLoaderImpl();

function buildSkillGapItems(result: TalentCheckResult): SkillsetGapEntry[] {
  return result.skill_gaps;
}

function getSeverityClasses(severity: SkillsetGapEntry["severity"]) {
  switch (severity) {
    case "high":
      return {
        badgeClass: "border-red-200 bg-red-600 text-white",
        barClass: "bg-red-600",
      };
    case "medium":
      return {
        badgeClass: "border-amber-200 bg-amber-100 text-amber-800",
        barClass: "bg-amber-500",
      };
    default:
      return {
        badgeClass: "border-emerald-200 bg-emerald-100 text-emerald-700",
        barClass: "bg-emerald-600",
      };
  }
}

function getRecommendationList(result: TalentCheckResult) {
  const seen = new Set<string>();

  return result.recommendations.filter((recommendation) => {
    const normalized = recommendation.trim().toLowerCase();
    if (seen.has(normalized)) {
      return false;
    }

    seen.add(normalized);
    return true;
  });
}

function TalentCheckPage() {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("");
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>("");
  const [result, setResult] = useState<TalentCheckResult | null>(null);

  const selectedCandidate = candidateProfiles.find((candidate) => candidate.candidate_id === selectedCandidateId) ?? null;
  const selectedCompany = companies.find((company) => company.id === selectedCompanyId) ?? null;
  const skillGapItems = result ? buildSkillGapItems(result) : [];
  const recommendationItems = result ? getRecommendationList(result) : [];
  const strongAreas = result
    ? result.skill_gaps
        .filter((item) => item.gap_score <= 1)
        .map((item) => item.skill_name)
    : [];
  const improvementAreas = result
    ? result.skill_gaps
        .filter((item) => item.gap_score > 1)
        .map((item) => item.skill_name)
    : [];

  const handleCheckTalent = () => {
    if (!selectedCandidate || !selectedCompanyId) {
      return;
    }

    const snapshot = snapshotLoader.getCompanySnapshot(selectedCompanyId);
    const evaluation = evaluateTalentCheck(selectedCandidate, snapshot, selectedCompanyId);
    setResult(evaluation);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5" /> Talent Intelligence
              </div>
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                Talent Check
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Review candidate readiness, spot the biggest skill gaps, and follow through with focused recommendations.
              </p>
            </div>
            <Badge variant="secondary" className="rounded-full px-3 py-1 text-sm">
              <TrendingUp className="mr-2 h-4 w-4" /> Readiness overview
            </Badge>
          </div>
        </header>

        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BriefcaseBusiness className="h-5 w-5 text-[#2563eb]" /> Assessment setup
              </CardTitle>
              <CardDescription>Select the company and candidate profile to review.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Company</label>
                  <Select value={selectedCompanyId} onValueChange={setSelectedCompanyId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Candidate</label>
                  <Select value={selectedCandidateId} onValueChange={setSelectedCandidateId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose candidate" />
                    </SelectTrigger>
                    <SelectContent>
                      {candidateProfiles.map((candidate) => (
                        <SelectItem key={candidate.candidate_id} value={candidate.candidate_id}>
                          {candidate.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={handleCheckTalent} disabled={!selectedCandidate || !selectedCompanyId}>
                  Check Talent
                </Button>
              </div>
            </CardContent>
          </Card>

          {result ? (
            <ReadinessScoreCard
              readinessScore={result.readiness_score}
              result={result}
              strongAreas={strongAreas}
              improvementAreas={improvementAreas}
            />
          ) : (
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="text-lg">Readiness Score</CardTitle>
                <CardDescription>Select a company and candidate, then run the evaluation.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-xl border border-dashed border-border bg-background/70 p-6 text-sm text-muted-foreground">
                  No evaluation has been run yet.
                </div>
              </CardContent>
            </Card>
          )}
        </section>

        <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Skill Gap</CardTitle>
              <CardDescription>Key areas that may need additional support before readiness is complete.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {result ? (
                skillGapItems.map((item) => {
                  const severityClasses = getSeverityClasses(item.severity);
                  const requiredPercent = (item.required_level / 10) * 100;
                  const candidatePercent = (item.candidate_level / 10) * 100;

                  return (
                    <div key={`${item.skill_name}-${item.category_code}`} className="rounded-lg border border-border bg-background/70 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-foreground">{item.skill_name}</p>
                            <Badge variant="outline" className={`rounded-full capitalize ${severityClasses.badgeClass}`}>
                              {item.severity}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {getCategoryLabel(item.category_code)}
                          </p>
                        </div>
                        <div className="text-sm font-medium text-foreground">
                          Gap {item.gap_score}
                        </div>
                      </div>

                      <div className="mt-4 space-y-3 text-sm">
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div>
                            <div className="mb-1 flex items-center justify-between text-muted-foreground">
                              <span>Required Level</span>
                              <span className="font-medium text-foreground">{item.required_level}/10</span>
                            </div>
                            <Progress value={requiredPercent} className="h-2" />
                          </div>
                          <div>
                            <div className="mb-1 flex items-center justify-between text-muted-foreground">
                              <span>Candidate Level</span>
                              <span className="font-medium text-foreground">{item.candidate_level}/10</span>
                            </div>
                            <Progress value={candidatePercent} className="h-2" />
                          </div>
                        </div>

                        <div className="rounded-md border border-border/70 bg-background p-3">
                          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                            Recommendation
                          </div>
                          <p className="text-sm text-foreground">{item.recommendation}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
                  Run the evaluation to view skill gaps.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Recommendations</CardTitle>
              <CardDescription>Recommended next steps to improve readiness and confidence.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {result ? (
                <>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Recommended Next Steps
                  </h3>
                  {recommendationItems.map((recommendation) => (
                    <div key={recommendation} className="flex items-start gap-3 rounded-lg border border-border bg-background/70 p-4">
                      <div className="mt-0.5 rounded-full bg-[#eff6ff] p-2 text-[#2563eb]">
                        <ArrowRight className="h-4 w-4" />
                      </div>
                      <p className="text-sm text-foreground">{recommendation}</p>
                    </div>
                  ))}
                </>
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-background/70 p-4 text-sm text-muted-foreground">
                  Recommendations will appear after the evaluation is run.
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <div className="flex justify-end">
          <Button variant="outline" disabled>
            Export summary
          </Button>
        </div>
      </div>
    </div>
  );
}
