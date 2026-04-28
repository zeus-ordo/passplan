import { describe, expect, it } from 'vitest';

import { createEmptyCaseDraft } from '@/lib/schema/case-schema';
import { mapCaseToForm12Template } from '@/lib/documents/form12-mapper';

describe('form1-2 mapper', () => {
  it('maps narrative fields, table rows, and financial values', () => {
    const draft = createEmptyCaseDraft();
    draft.applicantProfile.fullName = 'Jane Founder';
    draft.businessProfile.motivation = 'I want to build in Fukuoka.';
    draft.businessProfile.role = 'Founder and CEO';
    draft.businessProfile.background = '10 years in trade operations';
    draft.businessProfile.plannedFoundingDate = '2026-09-01';
    draft.businessProfile.productsOrServices = 'Cross-border trade enablement';
    draft.addressInfo.businessOfficeAddress = 'Hakata, Fukuoka';
    draft.businessOutline.summary = 'A service for small brands entering Japan.';
    draft.businessOutline.salesMethod = 'Direct B2B sales';
    draft.businessOutline.requiredResources = 'Office, licenses, staff';
    draft.businessOutline.profitabilityReason = 'Strong export demand';
    draft.shareholders.push({ name: 'Jane Founder', address: 'Taipei', ownershipRatio: 100 });
    draft.activitySchedule.push({ phaseKey: 'month1', dateLabel: '2026/04', activity: 'Market validation', necessaryFunds: 500 });
    draft.activitySchedule.push({ phaseKey: 'month2', dateLabel: '2026/05', activity: 'Supplier outreach', necessaryFunds: 300 });
    draft.profitPlan.years.year1.sales = 10000;
    draft.profitPlan.years.year1.rentUtilitiesInternet = 1200;
    draft.capitalPlan.cashBalanceAtOpening = 5000;
    draft.capitalPlan.useOfCapital.year1.facilityEquipment = 900;

    const mapped = mapCaseToForm12Template(draft);

    expect(mapped.applicantName).toBe('Jane Founder');
    expect(mapped.motivation).toContain('Fukuoka');
    expect(mapped.shareholders).toHaveLength(1);
    expect(mapped.scheduleRows[0]?.activity).toBe('Market validation');
    expect(mapped.month2Activity).toBe('Supplier outreach');
    expect(mapped.expectedProfits.year1.sales).toBe(10000);
    expect(mapped.year1RentUtilitiesInternet).toBe(1200);
    expect(mapped.capitalPlan.cashBalanceAtOpening).toBe(5000);
    expect(mapped.year1FacilityEquipment).toBe(900);
  });
});
