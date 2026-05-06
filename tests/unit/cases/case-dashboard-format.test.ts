import { describe, expect, it } from 'vitest';

import { formatDashboardUpdatedAt } from '@/components/cases/case-dashboard-format';

describe('case dashboard date formatting', () => {
  it('formats updated timestamps in a deterministic UTC string', () => {
    expect(formatDashboardUpdatedAt('2026-05-06T12:34:56.000Z')).toBe('2026-05-06 12:34:56 UTC');
  });
});
