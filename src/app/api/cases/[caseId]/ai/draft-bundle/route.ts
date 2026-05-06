import { NextResponse } from 'next/server';

import { createEnvAiClient } from '@/lib/ai/client';
import { executeDraftBundle, type DraftBundleMode } from '@/lib/ai/draft-bundle-service';
import { generateFinanceAssumptionDraft } from '@/lib/ai/finance-assumption-service-runtime';
import { generateSectionDraft } from '@/lib/ai/section-service-runtime';
import type { DraftableSection, SectionDraftResult } from '@/lib/ai/section-service';
import { caseSchema } from '@/lib/schema/case-schema';
import { createCaseRepository } from '@/lib/storage/repository-factory';

type DraftBundleRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

function buildFallbackSectionDraft(section: DraftableSection): SectionDraftResult {
  return {
    draftText: `Draft refreshed for ${section}.`,
    unresolvedQuestions: [],
    assumedFields: [`section:${section}`],
  };
}

export async function POST(request: Request, context: DraftBundleRouteContext) {
  const { caseId } = await context.params;
  const body = (await request.json()) as {
    mode?: DraftBundleMode;
    currentDraft?: unknown;
  };

  const repository = createCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const sourceDraft = body.currentDraft ? caseSchema.parse(body.currentDraft) : currentCase;

  const client = createEnvAiClient();
  let usedFallback = false;

  const result = await executeDraftBundle(
    sourceDraft,
    {
      mode: body.mode === 'narrativeWithFinance' ? 'narrativeWithFinance' : 'narrativeOnly',
      targetLanguage: sourceDraft.documentLanguage,
    },
    {
      async generateSectionDraft(sectionRequest) {
        if (client) {
          try {
            return await generateSectionDraft(client, sectionRequest);
          } catch {
            usedFallback = true;
          }
        } else {
          usedFallback = true;
        }

        return buildFallbackSectionDraft(sectionRequest.draftableSection);
      },
      async generateFinanceAssumptionDraft(financeRequest) {
        if (client) {
          try {
            return await generateFinanceAssumptionDraft(client, financeRequest);
          } catch {
            usedFallback = true;
          }
        } else {
          usedFallback = true;
        }

        return {
          assumptions: sourceDraft.profitPlan.assumptions,
          unresolvedQuestions: ['finance assumptions need confirmation'],
          assumedFields: ['profitPlan.assumptions'],
        };
      },
    },
  );

  const saved = await repository.update(caseId, result.draft);

  return NextResponse.json({
    case: saved,
    generatedSections: result.generatedSections,
    includedFinanceAssumptions: result.includedFinanceAssumptions,
    usedFallback,
  });
}
