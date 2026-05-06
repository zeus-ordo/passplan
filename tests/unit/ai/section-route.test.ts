import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';

const { mockGetById, mockUpdate, mockCreateEnvAiClient, mockGenerateSectionDraft } = vi.hoisted(() => ({
  mockGetById: vi.fn(),
  mockUpdate: vi.fn(),
  mockCreateEnvAiClient: vi.fn(),
  mockGenerateSectionDraft: vi.fn(),
}));

vi.mock('@/lib/storage/repository-factory', () => ({
  createCaseRepository: () => ({
    getById: mockGetById,
    update: mockUpdate,
  }),
}));

vi.mock('@/lib/ai/client', async () => {
  const actual = await vi.importActual<typeof import('@/lib/ai/client')>('@/lib/ai/client');

  return {
    ...actual,
    createEnvAiClient: mockCreateEnvAiClient,
  };
});

vi.mock('@/lib/ai/section-service-runtime', async () => {
  const actual = await vi.importActual<typeof import('@/lib/ai/section-service-runtime')>('@/lib/ai/section-service-runtime');

  return {
    ...actual,
    generateSectionDraft: mockGenerateSectionDraft,
  };
});

describe('section route', () => {
  beforeEach(() => {
    mockGetById.mockReset();
    mockUpdate.mockReset();
    mockCreateEnvAiClient.mockReset();
    mockGenerateSectionDraft.mockReset();
  });

  it('uses currentDraft from the editor for preview generation', async () => {
    const { POST } = await import('../../../app/api/cases/[caseId]/ai/section/route');
    const persistedDraft = createEmptyCaseDraft();
    const currentDraft = createEmptyCaseDraft();
    currentDraft.businessOutline.summary = 'Unsaved editor summary';

    mockGetById.mockResolvedValue(persistedDraft);
    mockCreateEnvAiClient.mockReturnValue({});
    mockGenerateSectionDraft.mockResolvedValue({
      draftText: 'Generated section',
      unresolvedQuestions: ['registered office address'],
      assumedFields: ['businessOutline.summary'],
    });

    await POST(
      new Request('http://localhost/api/cases/case-1/ai/section', {
        method: 'POST',
        body: JSON.stringify({ section: 'businessConcept', previewOnly: true, currentDraft }),
        headers: { 'Content-Type': 'application/json' },
      }),
      { params: Promise.resolve({ caseId: 'case-1' }) },
    );

    expect(mockGenerateSectionDraft).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        structuredFacts: expect.objectContaining({ businessSummary: 'Unsaved editor summary' }),
      }),
    );
  });
});
