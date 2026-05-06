import { describe, expect, it } from 'vitest';

import { buildCaseDraftFromEditorState, getEditorDraftStateFromCase } from '@/components/forms/case-editor-draft-state';
import { createEmptyCaseDraft } from '@/lib/schema/case-schema';

describe('case editor draft state', () => {
  it('hydrates generated narrative and finance values into editor-friendly strings', () => {
    const draft = createEmptyCaseDraft();
    draft.businessProfile.motivation = 'Generated Fukuoka motivation';
    draft.businessProfile.role = 'Founder and operator';
    draft.businessProfile.background = 'Ten years in cross-border brand support';
    draft.businessOutline.requiredResources = 'Office, bilingual staff, fulfillment partner';
    draft.profitPlan.assumptions.year1Revenue = 6500000;
    draft.profitPlan.years.year1.sales = 6500000;
    draft.activitySchedule = [
      {
        phaseKey: 'month1',
        dateLabel: '2026/04',
        activity: 'Set up local office',
        necessaryFunds: 500000,
      },
    ];

    const state = getEditorDraftStateFromCase(draft);

    expect(state.fukuokaMotivation).toBe('Generated Fukuoka motivation');
    expect(state.businessRole).toBe('Founder and operator');
    expect(state.businessBackground).toContain('cross-border');
    expect(state.requiredResources).toContain('bilingual staff');
    expect(state.financeAssumptions.year1Revenue).toBe('6500000');
    expect(state.financialInputs.year1.sales).toBe('6500000');
    expect(state.timelineRows[0]?.values.activity).toBe('Set up local office');
    expect(state.documentLanguage).toBe('ja');
  });

  it('writes current editor narrative values back into localized content for the active language', () => {
    const draft = createEmptyCaseDraft();
    const state = getEditorDraftStateFromCase(draft);
    state.documentLanguage = 'en';
    state.businessSummary = 'English business summary';
    state.businessRole = 'English founder role';
    state.requiredResources = 'English required resources';
    state.timelineRows = [
      {
        id: 'row-1',
        values: {
          phaseKey: 'month1',
          dateLabel: '2026/04',
          activity: 'English activity',
          necessaryFunds: '1000',
        },
      },
    ];

    const updated = buildCaseDraftFromEditorState(draft, state);

    expect(updated.localizedContent.en.businessConcept).toBe('English business summary');
    expect(updated.localizedContent.en.businessRole).toBe('English founder role');
    expect(updated.localizedContent.en.requiredResources).toBe('English required resources');
    expect(updated.localizedContent.en.timeline).toEqual(['English activity']);
  });
});
