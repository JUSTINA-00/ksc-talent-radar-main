import { CATEGORY_CODES, type CategoryCode } from "@/shared/schema";

export type CompanySkillsetSnapshot = Record<CategoryCode, number>;

export interface CompanySkillsetSnapshotLoader {
  getCompanySnapshot(companyId: string): CompanySkillsetSnapshot;
}

const companySkillsetSnapshots: Record<string, CompanySkillsetSnapshot> = {
  "company-acme": Object.fromEntries(
    CATEGORY_CODES.map((category) => {
      const defaults: Record<CategoryCode, number> = {
        DS: 4,
        ENG: 7,
        PM: 5,
        QA: 4,
        ML: 3,
        DATA: 6,
        SEC: 4,
      };

      return [category, defaults[category]];
    })
  ) as CompanySkillsetSnapshot,
  "company-northstar": Object.fromEntries(
    CATEGORY_CODES.map((category) => {
      const defaults: Record<CategoryCode, number> = {
        DS: 5,
        ENG: 6,
        PM: 6,
        QA: 5,
        ML: 4,
        DATA: 7,
        SEC: 5,
      };

      return [category, defaults[category]];
    })
  ) as CompanySkillsetSnapshot,
  "company-helio": Object.fromEntries(
    CATEGORY_CODES.map((category) => {
      const defaults: Record<CategoryCode, number> = {
        DS: 3,
        ENG: 5,
        PM: 4,
        QA: 3,
        ML: 2,
        DATA: 4,
        SEC: 3,
      };

      return [category, defaults[category]];
    })
  ) as CompanySkillsetSnapshot,
};

export class CompanySkillsetSnapshotLoaderImpl implements CompanySkillsetSnapshotLoader {
  getCompanySnapshot(companyId: string): CompanySkillsetSnapshot {
    return companySkillsetSnapshots[companyId] ?? Object.fromEntries(CATEGORY_CODES.map((category) => [category, 0])) as CompanySkillsetSnapshot;
  }
}
