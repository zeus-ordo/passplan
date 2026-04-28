import { NextResponse } from 'next/server';

import { caseSchema } from '@/lib/schema/case-schema';
import { createCaseRepository } from '@/lib/storage/repository-factory';

type CaseRouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

export async function GET(_: Request, context: CaseRouteContext) {
  const { caseId } = await context.params;
  const repository = createCaseRepository();
  const currentCase = await repository.getById(caseId);

  if (!currentCase) {
    return NextResponse.json({ message: 'Case not found' }, { status: 404 });
  }

  return NextResponse.json({ case: currentCase });
}

export async function PUT(request: Request, context: CaseRouteContext) {
  const { caseId } = await context.params;
  const repository = createCaseRepository();
  const payload = caseSchema.parse(await request.json());
  const updated = await repository.update(caseId, payload);

  return NextResponse.json({ case: updated });
}
