import { z } from 'zod';

import type { CaseDraft } from '@/types/case';

export const form3Schema = z.object({
  currentDate: z.string().min(1),
  furigana: z.string().min(1),
  nameInJapanese: z.string().min(1),
  dateOfBirth: z.string().min(1),
  currentAddress: z.string().min(1),
  currentPhoneNumber: z.string().min(1),
});

export function toForm3Candidate(input: CaseDraft) {
  return {
    currentDate: input.applicantProfile.applicationDate,
    furigana: input.applicantProfile.furigana,
    nameInJapanese: input.applicantProfile.nameInJapanese,
    dateOfBirth: input.applicantProfile.dateOfBirth,
    currentAddress: input.addressInfo.currentAddress,
    currentPhoneNumber: input.contactInfo.currentAddressPhoneNumber || input.contactInfo.phoneNumber,
  };
}
