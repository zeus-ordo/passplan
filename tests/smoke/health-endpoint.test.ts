import { describe, expect, it } from 'vitest';

import { GET } from '../../app/api/health/route';

describe('health endpoint', () => {
  it('returns readiness information', async () => {
    const response = await GET();
    const payload = (await response.json()) as {
      status: string;
      readyForProduction: boolean;
      runtime: {
        ai: {
          provider: string;
        };
        supportedDocumentLanguages: string[];
      };
    };

    expect(['ready', 'degraded']).toContain(payload.status);
    expect(typeof payload.readyForProduction).toBe('boolean');
    expect(['openai-compatible', 'fallback-only']).toContain(payload.runtime.ai.provider);
    expect(Array.isArray(payload.runtime.supportedDocumentLanguages)).toBe(true);
  });
});
