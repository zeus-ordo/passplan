import { NextResponse } from 'next/server';

import { applySectionDraft, type DraftableSection, type SectionDraftResult } from '@/lib/ai/section-service';
import { caseSchema } from '@/lib/schema/case-schema';
import { FileCaseRepository } from '@/lib/storage/file-case-repository';

type SectionRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

export async function POST(request: Request, context: SectionRouteContext) {
  const { caseId } = await context.params;
  const body = (await request.json()) as {
    section: DraftableSection;
    result: SectionDraftResult;
    currentDraft?: unknown;
  };

  const repository = new FileCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const sourceDraft = body.currentDraft ? caseSchema.parse(body.currentDraft) : currentCase;

  const updated = applySectionDraft(sourceDraft, body.section, body.result);
  const saved = await repository.update(caseId, updated);

  return NextResponse.json({ case: saved });
}
