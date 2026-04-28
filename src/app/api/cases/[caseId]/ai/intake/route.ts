import { NextResponse } from 'next/server';

import type { AppLocale } from '@/lib/i18n/config';
import { buildIntakeExtractionPrompt } from '@/lib/ai/prompts/intake-extraction';
import { deriveIntakeExtractionFromTranscript, mergeIntakeExtraction, type IntakeExtraction } from '@/lib/ai/intake-service';
import { FileCaseRepository } from '@/lib/storage/file-case-repository';

type IntakeRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

export async function POST(request: Request, context: IntakeRouteContext) {
  const { caseId } = await context.params;
  const body = (await request.json()) as {
    transcript: string;
    locale: AppLocale;
    extraction?: IntakeExtraction;
  };

  const repository = new FileCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const prompt = buildIntakeExtractionPrompt({ transcript: body.transcript, locale: body.locale });
  const extraction = body.extraction ?? deriveIntakeExtractionFromTranscript(body.transcript);
  const merged = mergeIntakeExtraction(currentCase, extraction);
  const updated = await repository.update(caseId, merged);

  return NextResponse.json({ case: updated, prompt });
}
