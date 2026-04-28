import type { FinanceAssumptions } from '@/lib/finance/generator';
import type { supportedIndustryCategories } from '@/lib/schema/case-schema';

type IndustryCategory = (typeof supportedIndustryCategories)[number] | null;

const standardPreset: Omit<FinanceAssumptions, 'year1Revenue' | 'fullTimeHeadcount' | 'partTimeHeadcount' | 'annualFullTimeCostPerPerson' | 'annualPartTimeCostPerPerson'> = {
  costRatio: 0.3,
  growthRateYear2: 0.15,
  growthRateYear3: 0.1,
  expenseProfile: 'standard',
};

export function getFinancePresetForIndustry(industry: IndustryCategory) {
  switch (industry) {
    case 'knowledgeCreation':
      return { ...standardPreset, costRatio: 0.2, growthRateYear2: 0.2, growthRateYear3: 0.15, expenseProfile: 'aggressive' as const };
    case 'healthMedicalWelfare':
      return { ...standardPreset, costRatio: 0.35, growthRateYear2: 0.12, growthRateYear3: 0.1, expenseProfile: 'standard' as const };
    case 'environmentEnergy':
      return { ...standardPreset, costRatio: 0.4, growthRateYear2: 0.18, growthRateYear3: 0.12, expenseProfile: 'aggressive' as const };
    case 'logistics':
      return { ...standardPreset, costRatio: 0.45, growthRateYear2: 0.12, growthRateYear3: 0.1, expenseProfile: 'standard' as const };
    case 'trade':
      return { ...standardPreset, costRatio: 0.32, growthRateYear2: 0.15, growthRateYear3: 0.12, expenseProfile: 'standard' as const };
    default:
      return standardPreset;
  }
}
