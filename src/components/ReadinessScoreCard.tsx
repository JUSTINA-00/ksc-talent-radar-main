import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import type { TalentCheckResult } from "@/shared/schema";

interface ReadinessScoreCardProps {
  readinessScore: number;
  result?: TalentCheckResult;
  strongAreas?: string[];
  improvementAreas?: string[];
}

function getScoreTone(score: number) {
  if (score > 80) {
    return {
      label: "Strong match",
      ringClass: "stroke-[#16a34a]",
      textClass: "text-[#166534]",
      bgClass: "bg-[#dcfce7]",
    };
  }

  if (score >= 60) {
    return {
      label: "On track",
      ringClass: "stroke-[#ca8a04]",
      textClass: "text-[#854d0e]",
      bgClass: "bg-[#fef3c7]",
    };
  }

  return {
    label: "Needs attention",
    ringClass: "stroke-[#dc2626]",
    textClass: "text-[#991b1b]",
    bgClass: "bg-[#fee2e2]",
  };
}

export function ReadinessScoreCard({ readinessScore, result, strongAreas = [], improvementAreas = [] }: ReadinessScoreCardProps) {
  const tone = getScoreTone(readinessScore);
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (readinessScore / 100) * circumference;

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <TrendingUp className="h-5 w-5 text-[#2563eb]" /> Readiness Score
        </CardTitle>
        <CardDescription>Current readiness snapshot for the selected candidate.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`rounded-xl border border-border p-5 ${tone.bgClass}`}>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative flex h-24 w-24 items-center justify-center">
                <svg viewBox="0 0 120 120" className="h-24 w-24 -rotate-90">
                  <circle cx="60" cy="60" r={radius} stroke="#e5e7eb" strokeWidth="10" fill="none" />
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    strokeWidth="10"
                    fill="none"
                    strokeLinecap="round"
                    className={tone.ringClass}
                    style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-semibold text-foreground">{readinessScore}%</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Overall readiness</p>
                <p className={`mt-1 text-lg font-semibold ${tone.textClass}`}>{tone.label}</p>
              </div>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className={`rounded-full px-3 py-1 text-sm font-medium ${tone.bgClass} ${tone.textClass}`}>
                {readinessScore > 80 ? "Ready" : readinessScore >= 60 ? "Developing" : "Early stage"}
              </div>
              <div className="text-sm text-muted-foreground">
                {result?.generated_at ? `Generated ${new Date(result.generated_at).toLocaleDateString()}` : "Ready for review"}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-background/70 p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Strong Areas
            </div>
            {strongAreas.length > 0 ? (
              <ul className="space-y-2 text-sm text-foreground">
                {strongAreas.map((area) => (
                  <li key={area} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> {area}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No strong areas identified yet.</p>
            )}
          </div>

          <div className="rounded-lg border border-border bg-background/70 p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Improvement Areas
            </div>
            {improvementAreas.length > 0 ? (
              <ul className="space-y-2 text-sm text-foreground">
                {improvementAreas.map((area) => (
                  <li key={area} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500" /> {area}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No growth areas identified yet.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
