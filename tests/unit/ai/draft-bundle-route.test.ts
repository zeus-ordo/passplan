import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';

const { mockGetById, mockUpdate, mockCreateEnvAiClient, mockExecuteDraftBundle } = vi.hoisted(() => ({
  mockGetById: vi.fn(),
  mockUpdate: vi.fn(),
  mockCreateEnvAiClient: vi.fn(),
  mockExecuteDraftBundle: vi.fn(),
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

vi.mock('@/lib/ai/draft-bundle-service', async () => {
  const actual = await vi.importActual<typeof import('@/lib/ai/draft-bundle-service')>('@/lib/ai/draft-bundle-service');

  return {
    ...actual,
    executeDraftBundle: mockExecuteDraftBundle,
  };
});

describe('draft bundle route', () => {
  beforeEach(() => {
    mockGetById.mockReset();
    mockUpdate.mockReset();
    mockCreateEnvAiClient.mockReset();
    mockExecuteDraftBundle.mockReset();
  });

  it('returns 404 when the case cannot be found', async () => {
    const { POST } = await import('@/app/api/cases/[caseId]/ai/draft-bundle/route');
    mockGetById.mockResolvedValue(null);

    const response = await POST(
      new Request('http://localhost/api/cases/missing/ai/draft-bundle', {
        method: 'POST',
        body: JSON.stringify({ mode: 'narrativeOnly' }),
        headers: { 'Content-Type': 'application/json' },
      }),
      { params: Promise.resolve({ caseId: 'missing' }) },
    );

    expect(response.status).toBe(404);
  });

  it('persists and returns the updated draft', async () => {
    const { POST } = await import('@/app/api/cases/[caseId]/ai/draft-bundle/route');
    const draft = createEmptyCaseDraft();
    const updatedDraft = createEmptyCaseDraft();
    updatedDraft.businessProfile.motivation = 'Generated motivation';

    mockGetById.mockResolvedValue(draft);
    mockCreateEnvAiClient.mockReturnValue({});
    mockExecuteDraftBundle.mockResolvedValue({
      draft: updatedDraft,
      generatedSections: ['fukuokaMotivation'],
      includedFinanceAssumptions: true,
    });
    mockUpdate.mockResolvedValue(updatedDraft);

    const response = await POST(
      new Request('http://localhost/api/cases/case-1/ai/draft-bundle', {
        method: 'POST',
        body: JSON.stringify({ mode: 'narrativeWithFinance' }),
        headers: { 'Content-Type': 'application/json' },
      }),
      { params: Promise.resolve({ caseId: 'case-1' }) },
    );

    const payload = (await response.json()) as {
      case: typeof updatedDraft;
      includedFinanceAssumptions: boolean;
    };

    expect(mockExecuteDraftBundle).toHaveBeenCalled();
    expect(mockUpdate).toHaveBeenCalledWith('case-1', updatedDraft);
    expect(payload.case.businessProfile.motivation).toBe('Generated motivation');
    expect(payload.includedFinanceAssumptions).toBe(true);
  });

  it('uses currentDraft from the editor when provided', async () => {
    const { POST } = await import('@/app/api/cases/[caseId]/ai/draft-bundle/route');
    const persistedDraft = createEmptyCaseDraft();
    const currentDraft = createEmptyCaseDraft();
    currentDraft.businessOutline.summary = 'Unsaved editor summary';

    mockGetById.mockResolvedValue(persistedDraft);
    mockCreateEnvAiClient.mockReturnValue({});
    mockExecuteDraftBundle.mockResolvedValue({
      draft: currentDraft,
      generatedSections: [],
      includedFinanceAssumptions: false,
    });
    mockUpdate.mockResolvedValue(currentDraft);

    await POST(
      new Request('http://localhost/api/cases/case-1/ai/draft-bundle', {
        method: 'POST',
        body: JSON.stringify({ mode: 'narrativeOnly', currentDraft }),
        headers: { 'Content-Type': 'application/json' },
      }),
      { params: Promise.resolve({ caseId: 'case-1' }) },
    );

    expect(mockExecuteDraftBundle).toHaveBeenCalledWith(
      expect.objectContaining({ businessOutline: expect.objectContaining({ summary: 'Unsaved editor summary' }) }),
      expect.anything(),
      expect.anything(),
    );
  });
});
