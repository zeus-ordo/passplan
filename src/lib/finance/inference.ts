import type { supportedIndustryCategories } from '@/lib/schema/case-schema';

type IndustryCategory = (typeof supportedIndustryCategories)[number] | null;

const inferenceRules: Array<{ keywords: string[]; industry: Exclude<IndustryCategory, null> }> = [
  { keywords: ['logistics', 'warehouse', 'shipping', 'delivery'], industry: 'logistics' },
  { keywords: ['trade', 'cross-border', 'import', 'export'], industry: 'trade' },
  { keywords: ['health', 'medical', 'welfare', 'clinic', 'care'], industry: 'healthMedicalWelfare' },
  { keywords: ['energy', 'solar', 'environment', 'sustainability'], industry: 'environmentEnergy' },
  { keywords: ['software', 'saas', 'ai', 'technology', 'knowledge'], industry: 'knowledgeCreation' },
];

export function inferIndustryCategoryFromSummary(summary: string): IndustryCategory {
  const normalized = summary.toLowerCase();

  for (const rule of inferenceRules) {
    if (rule.keywords.some((keyword) => normalized.includes(keyword))) {
      return rule.industry;
    }
  }

  return null;
}
