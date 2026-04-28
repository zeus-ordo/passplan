import type { AppLocale } from '@/lib/i18n/config';

type IntakePromptInput = {
  transcript: string;
  locale: AppLocale;
};

export function buildIntakeExtractionPrompt({ transcript, locale }: IntakePromptInput) {
  return [
    `Locale: ${locale}`,
    'Extract applicant and business facts into structured JSON.',
    'Preserve distinctions between confirmed facts, assumed values, and missing information.',
    'Do not rewrite official consent or legal template text.',
    'Transcript:',
    transcript,
  ].join('\n');
}
