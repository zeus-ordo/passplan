import type { CaseDraft } from '@/types/case';

export type Form1TemplateData = {
  applicationDate: string;
  applicantName: string;
  nationalityOrRegion: string;
  address: string;
  phoneNumber: string;
  emailAddress: string;
};

export function mapCaseToForm1Template(input: CaseDraft): Form1TemplateData {
  return {
    applicationDate: input.applicantProfile.applicationDate,
    applicantName: input.applicantProfile.fullName,
    nationalityOrRegion: input.applicantProfile.nationalityOrRegion,
    address: input.addressInfo.currentAddress,
    phoneNumber: input.contactInfo.phoneNumber,
    emailAddress: input.contactInfo.emailAddress,
  };
}
