import { z } from 'zod';

import type { CaseDraft } from '@/types/case';

export const form1Schema = z.object({
  applicationDate: z.string().min(1),
  applicantName: z.string().min(1),
  nationalityOrRegion: z.string().min(1),
  address: z.string().min(1),
  phoneNumber: z.string().min(1),
  emailAddress: z.string().min(1),
});

export function toForm1Candidate(input: CaseDraft) {
  return {
    applicationDate: input.applicantProfile.applicationDate,
    applicantName: input.applicantProfile.fullName,
    nationalityOrRegion: input.applicantProfile.nationalityOrRegion,
    address: input.addressInfo.currentAddress,
    phoneNumber: input.contactInfo.phoneNumber,
    emailAddress: input.contactInfo.emailAddress,
  };
}
