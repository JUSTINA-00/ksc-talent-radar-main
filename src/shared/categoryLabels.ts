const CATEGORY_LABELS = {
  DS: "Data Structures",
  ENG: "Engineering",
  PM: "Project Management",
  QA: "Quality Assurance",
  ML: "Machine Learning",
  DATA: "Data",
  SEC: "Security",
} as const;

export function getCategoryLabel(categoryCode: string | undefined | null): string {
  if (!categoryCode) {
    return "General";
  }

  return CATEGORY_LABELS[categoryCode as keyof typeof CATEGORY_LABELS] ?? categoryCode;
}
