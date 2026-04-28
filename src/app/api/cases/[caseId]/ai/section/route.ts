import { NextResponse } from 'next/server';

import { applySectionDraft, type DraftableSection, type SectionDraftResult } from '@/lib/ai/section-service';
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
  };

  const repository = new FileCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  const updated = applySectionDraft(currentCase, body.section, body.result);
  const saved = await repository.update(caseId, updated);

  return NextResponse.json({ case: saved });
}
