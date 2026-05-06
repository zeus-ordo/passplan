import { NextResponse } from 'next/server';

import { createEnvAiClient } from '@/lib/ai/client';
import { caseSchema } from '@/lib/schema/case-schema';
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
    currentDraft?: unknown;
  };

  const repository = createCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const sourceDraft = body.currentDraft ? caseSchema.parse(body.currentDraft) : currentCase;

  const client = createEnvAiClient();
  let generatedResult: SectionDraftResult;
  let usedFallback = false;

  if (body.result) {
    generatedResult = body.result;
  } else if (client) {
    try {
        generatedResult = await generateSectionDraft(client, {
          draftableSection: body.section,
          targetLanguage: sourceDraft.documentLanguage,
          structuredFacts: {
            applicantName: sourceDraft.applicantProfile.fullName,
            productsOrServices: sourceDraft.businessProfile.productsOrServices,
            businessSummary: sourceDraft.businessOutline.summary,
            motivation: sourceDraft.businessProfile.motivation,
            role: sourceDraft.businessProfile.role,
            background: sourceDraft.businessProfile.background,
            salesMethod: sourceDraft.businessOutline.salesMethod,
            suppliersAndCosts: sourceDraft.businessOutline.suppliersAndCosts,
            requiredResources: sourceDraft.businessOutline.requiredResources,
            profitabilityReason: sourceDraft.businessOutline.profitabilityReason,
          },
          unresolvedData: sourceDraft.generationMetadata.unresolvedQuestions,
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

  const updated = applySectionDraft(sourceDraft, body.section, generatedResult);
  const saved = await repository.update(caseId, updated);

  return NextResponse.json({ case: saved, usedFallback });
}
