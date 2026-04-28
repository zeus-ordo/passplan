import { form1Schema, toForm1Candidate } from '@/lib/schema/form1-schema';
import { form12Schema, toForm12Candidate } from '@/lib/schema/form12-schema';
import { form3Schema, toForm3Candidate } from '@/lib/schema/form3-schema';
import type { CaseDraft } from '@/types/case';

export type CaseValidationResult = {
  errors: {
    form1: string[];
    form12: string[];
    form3: string[];
  };
  crossDocument: string[];
};

function getForm1Errors(input: CaseDraft): string[] {
  const candidate = toForm1Candidate(input);
  const result = form1Schema.safeParse(candidate);

  if (result.success) {
    return [];
  }

  const errors: string[] = [];

  if (!candidate.applicantName) errors.push('Applicant name is required for Form 1.');
  if (!candidate.nationalityOrRegion) errors.push('Nationality / region is required for Form 1.');
  if (!candidate.address) errors.push('Address is required for Form 1.');
  if (!candidate.phoneNumber) errors.push('Phone number is required for Form 1.');
  if (!candidate.emailAddress) errors.push('Email address is required for Form 1.');
  if (!candidate.applicationDate) errors.push('Application date is required for Form 1.');

  return errors;
}

function getForm12Errors(input: CaseDraft): string[] {
  const candidate = toForm12Candidate(input);
  const result = form12Schema.safeParse(candidate);

  if (result.success) {
    return [];
  }

  const errors: string[] = [];

  if (!candidate.motivation) errors.push('Business motivation is required for Form 1-2.');
  if (!candidate.businessSummary) errors.push('Business summary is required for Form 1-2.');
  if (!candidate.role) errors.push('Business role is required for Form 1-2.');
  if (!candidate.background) errors.push('Background information is required for Form 1-2.');
  if (!candidate.plannedFoundingDate) errors.push('Planned founding date is required for Form 1-2.');
  if (!candidate.productsOrServices) errors.push('Products or services are required for Form 1-2.');

  return errors;
}

function getForm3Errors(input: CaseDraft): string[] {
  const candidate = toForm3Candidate(input);
  const result = form3Schema.safeParse(candidate);

  if (result.success) {
    return [];
  }

  const errors: string[] = [];

  if (!candidate.nameInJapanese) errors.push('Name in Japanese characters is required for Form 3.');
  if (!candidate.dateOfBirth) errors.push('Date of birth is required for Form 3.');
  if (!candidate.currentDate) errors.push('Current date is required for Form 3.');
  if (!candidate.furigana) errors.push('Furigana is required for Form 3.');

  return errors;
}

function getCrossDocumentErrors(input: CaseDraft): string[] {
  const errors: string[] = [];
  const overrideMarker = 'Applicant name override:';
  const specialNoteName = input.resume.specialNotes.includes(overrideMarker)
    ? input.resume.specialNotes.split(overrideMarker)[1]?.trim()
    : '';

  if (specialNoteName && specialNoteName !== input.applicantProfile.fullName) {
    errors.push('Applicant name appears inconsistent across stored form sections.');
  }

  return errors;
}

export function validateCaseDraft(input: CaseDraft): CaseValidationResult {
  return {
    errors: {
      form1: getForm1Errors(input),
      form12: getForm12Errors(input),
      form3: getForm3Errors(input),
    },
    crossDocument: getCrossDocumentErrors(input),
  };
}
