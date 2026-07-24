import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { matchSkills } from "@/lib/skillMatching";
import { SAMPLE_CANDIDATES } from "@/data/sampleCandidates";
import { SAMPLE_JDS } from "@/data/sampleJDs";

export const Route = createFileRoute("/skill-match")({
  head: () => ({ meta: [{ title: "Skill Match — KITS" }] }),
  component: SkillMatchPage,
});

function SkillMatchPage() {
  const jd = SAMPLE_JDS[0];
  const results = SAMPLE_CANDIDATES.map((candidate) => ({
    candidate,
    result: matchSkills(candidate.skills, jd),
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#2563eb]">Skill Match</p>
          <h1 className="font-heading text-3xl font-semibold text-foreground">Candidate fit for JD analytics</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Compare sample candidate profiles against a sample job description using the app's skill matching module.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/" className="inline-flex items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:bg-secondary">
            Back home
          </Link>
          <Button asChild>
            <Link to="/company/skills">Open company skills</Link>
          </Button>
        </div>
      </div>

      <section className="rounded-3xl border border-border bg-card p-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Job description</p>
            <h2 className="text-xl font-semibold text-foreground">{jd.company} — {jd.role}</h2>
          </div>
          <span className="rounded-full bg-[#eff6ff] px-3 py-1.5 text-xs font-semibold text-[#2563eb]">{jd.skills.length} skills required</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {jd.skills.map((skill) => (
            <div key={skill.skill_name} className="rounded-2xl border border-border bg-background px-4 py-3">
              <p className="text-sm font-semibold text-foreground">{skill.skill_name}</p>
              <p className="mt-1 text-xs text-muted-foreground">Category: {skill.category_code}</p>
              <p className="mt-1 text-xs text-muted-foreground">Confidence: {skill.confidence ?? "unknown"}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        {results.map(({ candidate, result }) => (
          <article key={candidate.name} className="rounded-3xl border border-border bg-card p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{candidate.name}</h3>
                <p className="text-sm text-muted-foreground">Match score: {result.match_score}%</p>
              </div>
              <div className="inline-flex items-center rounded-full bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-[#4338ca]">
                {result.matched_skills.length} matched / {result.missing_skills.length} missing
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-background p-4">
                <p className="text-sm font-semibold text-foreground">Matched skills</p>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {result.matched_skills.length > 0 ? (
                    result.matched_skills.map((match) => (
                      <li key={`${match.jd_skill}-${match.candidate_skill}`}>
                        <span className="font-medium text-foreground">{match.candidate_skill}</span> → {match.jd_skill} <span className="text-xs text-muted-foreground">({Math.round(match.similarity * 100)}%)</span>
                      </li>
                    ))
                  ) : (
                    <li>No matches found</li>
                  )}
                </ul>
              </div>

              <div className="rounded-2xl border border-border bg-background p-4">
                <p className="text-sm font-semibold text-foreground">Missing JD skills</p>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {result.missing_skills.length > 0 ? (
                    result.missing_skills.map((skill) => (
                      <li key={skill.skill_name}>{skill.skill_name} <span className="text-xs text-muted-foreground">({skill.category_code})</span></li>
                    ))
                  ) : (
                    <li>All JD skills covered</li>
                  )}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
