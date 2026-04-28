import { z } from 'zod';

import type { CaseDraft } from '@/types/case';

export const form12Schema = z.object({
  applicantName: z.string().min(1),
  motivation: z.string().min(1),
  role: z.string().min(1),
  background: z.string().min(1),
  plannedFoundingDate: z.string().min(1),
  productsOrServices: z.string().min(1),
  businessSummary: z.string().min(1),
  salesMethod: z.string().min(1),
  requiredResources: z.string().min(1),
  profitabilityReason: z.string().min(1),
});

export function toForm12Candidate(input: CaseDraft) {
  return {
    applicantName: input.applicantProfile.fullName,
    motivation: input.businessProfile.motivation,
    role: input.businessProfile.role,
    background: input.businessProfile.background,
    plannedFoundingDate: input.businessProfile.plannedFoundingDate,
    productsOrServices: input.businessProfile.productsOrServices,
    businessSummary: input.businessOutline.summary,
    salesMethod: input.businessOutline.salesMethod,
    requiredResources: input.businessOutline.requiredResources,
    profitabilityReason: input.businessOutline.profitabilityReason,
  };
}
