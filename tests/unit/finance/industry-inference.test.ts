import { describe, expect, it } from 'vitest';

import { inferIndustryCategoryFromSummary } from '@/lib/finance/inference';

describe('industry inference from business summary', () => {
  it('infers trade-related summaries as trade', () => {
    expect(inferIndustryCategoryFromSummary('Cross-border trade support for wellness brands entering Japan.')).toBe('trade');
  });

  it('infers logistics-related summaries as logistics', () => {
    expect(inferIndustryCategoryFromSummary('Warehouse and logistics optimization for regional exporters.')).toBe('logistics');
  });

  it('returns null when there is not enough evidence', () => {
    expect(inferIndustryCategoryFromSummary('A new business idea for founders.')).toBeNull();
  });
});
