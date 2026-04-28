import { NextResponse } from 'next/server';

import { createEnvAiClient } from '@/lib/ai/client';
import { generateSectionDraft } from '@/lib/ai/section-service-runtime';
import { applySectionDraft, type DraftableSection, type SectionDraftResult } from '@/lib/ai/section-service';
import { createCaseRepository } from '@/lib/storage/repository-factory';

type SectionRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

export async function POST(request: Request, context: SectionRouteContext) {
  const { caseId } = await context.params;
  const body = (await request.json()) as {
    section: DraftableSection;
    result?: SectionDraftResult;
    previewOnly?: boolean;
  };

  const repository = createCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const client = createEnvAiClient();
  let generatedResult: SectionDraftResult;
  let usedFallback = false;

  if (body.result) {
    generatedResult = body.result;
  } else if (client) {
    try {
      generatedResult = await generateSectionDraft(client, {
        draftableSection: body.section,
        targetLanguage: currentCase.documentLanguage,
        structuredFacts: {
          applicantName: currentCase.applicantProfile.fullName,
          productsOrServices: currentCase.businessProfile.productsOrServices,
          businessSummary: currentCase.businessOutline.summary,
          motivation: currentCase.businessProfile.motivation,
        },
        unresolvedData: currentCase.generationMetadata.unresolvedQuestions,
      });
    } catch {
      generatedResult = {
        draftText: `Draft refreshed for ${body.section}.`,
        unresolvedQuestions: [],
        assumedFields: body.section === 'businessConcept' ? ['businessOutline.summary'] : [],
      };
      usedFallback = true;
    }
  } else {
    generatedResult = {
      draftText: `Draft refreshed for ${body.section}.`,
      unresolvedQuestions: [],
      assumedFields: body.section === 'businessConcept' ? ['businessOutline.summary'] : [],
    };
    usedFallback = true;
  }

  if (body.previewOnly) {
    return NextResponse.json({ suggestion: generatedResult, usedFallback });
  }

  const updated = applySectionDraft(currentCase, body.section, generatedResult);
  const saved = await repository.update(caseId, updated);

  return NextResponse.json({ case: saved, usedFallback });
}
