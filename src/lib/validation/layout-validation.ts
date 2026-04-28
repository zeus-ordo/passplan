import { templateRowLimits } from '@/lib/documents/template-limits';
import type { CaseDraft } from '@/types/case';

export type LayoutValidationResult = {
  blockingErrors: string[];
};

export function validateLayoutConstraints(input: CaseDraft): LayoutValidationResult {
  const blockingErrors: string[] = [];
  const form12Limits = templateRowLimits.form12;
  const form3Limits = templateRowLimits.form3;

  if (input.shareholders.length > form12Limits.shareholders) {
    blockingErrors.push('Shareholder rows exceed the Form 1-2 template limit.');
  }

  if (input.boardMembers.length > form12Limits.boardMembers) {
    blockingErrors.push('Board member rows exceed the Form 1-2 template limit.');
  }

  if (input.resume.academicHistory.length > form3Limits.academicHistory) {
    blockingErrors.push('Academic history rows exceed the Form 3 template limit.');
  }

  if (input.resume.workHistory.length > form3Limits.workHistory) {
    blockingErrors.push('Work history rows exceed the Form 3 template limit.');
  }

  if (input.resume.qualifications.length > form3Limits.qualifications) {
    blockingErrors.push('Qualification rows exceed the Form 3 template limit.');
  }

  return { blockingErrors };
}
