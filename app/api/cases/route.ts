import { NextResponse } from 'next/server';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { isSupportedLocale } from '@/lib/i18n/config';
import { isSupportedDocumentLanguage } from '@/lib/schema/case-schema-support';
import { createCaseRepository } from '@/lib/storage/repository-factory';

export async function POST(request: Request) {
  const body = (await request.json()) as {
    locale?: string;
    intakeMode?: 'chat' | 'manual';
    documentLanguage?: string;
  };

  const repository = createCaseRepository();
  const draft = createEmptyCaseDraft();
  const requestedLocale = body.locale ?? '';
  const requestedDocumentLanguage = body.documentLanguage ?? '';

  draft.generationMetadata.uiLanguage = isSupportedLocale(requestedLocale) ? requestedLocale : 'en';
  draft.generationMetadata.intakeMode = body.intakeMode === 'manual' ? 'manual' : 'chat';
  draft.documentLanguage = isSupportedDocumentLanguage(requestedDocumentLanguage) ? requestedDocumentLanguage : 'ja';

  const created = await repository.create(draft);

  return NextResponse.json({ id: created.id });
}

export async function GET() {
  const repository = createCaseRepository();
  const cases = await repository.list();

  return NextResponse.json({ cases });
}
