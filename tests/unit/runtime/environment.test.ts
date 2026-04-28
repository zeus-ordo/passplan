import { describe, expect, it } from 'vitest';

import { getRuntimeEnvironmentStatus } from '@/lib/runtime/environment';

describe('runtime environment status', () => {
  it('reports AI provider as unavailable when no API key is present', () => {
    const status = getRuntimeEnvironmentStatus({
      OPENAI_API_KEY: undefined,
      OPENAI_BASE_URL: undefined,
      OPENAI_MODEL: undefined,
      PDF_ENGINE: 'word-com',
    });

    expect(status.ai.available).toBe(false);
    expect(status.status).toBe('degraded');
  });

  it('reports AI provider as available when API key is present', () => {
    const status = getRuntimeEnvironmentStatus({
      OPENAI_API_KEY: 'test-key',
      OPENAI_BASE_URL: 'https://api.openai.com/v1',
      OPENAI_MODEL: 'gpt-4.1-mini',
      PDF_ENGINE: 'soffice',
    });

    expect(status.ai.available).toBe(true);
    expect(status.ai.model).toBe('gpt-4.1-mini');
    expect(status.readyForProduction).toBe(true);
  });

  it('reports supported document languages and storage mode', () => {
    const status = getRuntimeEnvironmentStatus({
      OPENAI_API_KEY: undefined,
      OPENAI_BASE_URL: undefined,
      OPENAI_MODEL: undefined,
      PDF_ENGINE: 'word-com',
    });

    expect(status.storage.mode).toBe('file-system');
    expect(status.supportedDocumentLanguages).toEqual(['zh-TW', 'en', 'ja']);
  });
});
