import { NextResponse } from 'next/server';

import { createEnvAiClient } from '@/lib/ai/client';
import { buildIntakeExtractionPrompt } from '@/lib/ai/prompts/intake-extraction';
import { deriveIntakeExtractionFromTranscript, mergeIntakeExtraction, type IntakeExtraction } from '@/lib/ai/intake-service';
import type { AppLocale } from '@/lib/i18n/config';
import { createCaseRepository } from '@/lib/storage/repository-factory';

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

  const repository = createCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const prompt = buildIntakeExtractionPrompt({ transcript: body.transcript, locale: body.locale });
  const client = createEnvAiClient();
  let extraction: IntakeExtraction;
  let usedFallback = false;

  if (body.extraction) {
    extraction = body.extraction;
  } else if (client) {
    try {
      extraction = await client.generateObject<IntakeExtraction>({
        systemPrompt: 'Extract structured entrepreneur visa intake facts. Separate confirmed, assumed, and missing information.',
        userPrompt: prompt,
        schemaName: 'IntakeExtraction',
        schema: {
          confirmed: {},
          assumed: {},
          missing: ['string'],
        },
      });
    } catch {
      extraction = deriveIntakeExtractionFromTranscript(body.transcript);
      usedFallback = true;
    }
  } else {
    extraction = deriveIntakeExtractionFromTranscript(body.transcript);
    usedFallback = true;
  }
  const merged = mergeIntakeExtraction(currentCase, extraction);
  const updated = await repository.update(caseId, merged);

  return NextResponse.json({ case: updated, prompt, usedFallback });
}
