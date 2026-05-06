import { z } from 'zod';

export const supportedDocumentLanguages = ['zh-TW', 'en', 'ja'] as const;
export const supportedIndustryCategories = [
  'knowledgeCreation',
  'healthMedicalWelfare',
  'environmentEnergy',
  'logistics',
  'trade',
] as const;

const historyEntrySchema = z.object({
  year: z.string().default(''),
  month: z.string().default(''),
  content: z.string().default(''),
});

const personSummarySchema = z.object({
  name: z.string().default(''),
  nationality: z.string().default(''),
  address: z.string().default(''),
  position: z.string().default(''),
});

const yearlyEmployeePlanSchema = z.object({
  yearLabel: z.enum(['year1', 'year2', 'year3']),
  fullTimeCount: z.number().int().nonnegative().default(0),
  fullTimeSalary: z.number().nonnegative().default(0),
  partTimeCount: z.number().int().nonnegative().default(0),
  partTimeSalary: z.number().nonnegative().default(0),
});

const yearlyFinancialValuesSchema = z.object({
  sales: z.number().default(0),
  costOfGoodsSold: z.number().default(0),
  grossProfit: z.number().default(0),
  sellingGeneralAdministrativeExpenses: z.number().default(0),
  rentUtilitiesInternet: z.number().default(0),
  advertisingExpense: z.number().default(0),
  businessConsignmentExpense: z.number().default(0),
  suppliesExpense: z.number().default(0),
  travelTransportationExpense: z.number().default(0),
  directorSalary: z.number().default(0),
  employeeSalary: z.number().default(0),
  legalWelfareExpense: z.number().default(0),
  otherExpense: z.number().default(0),
  operatingProfit: z.number().default(0),
  profitAfterTaxes: z.number().default(0),
});

const yearlyCapitalUseSchema = z.object({
  realEstate: z.number().default(0),
  facilityEquipment: z.number().default(0),
  loanRepayment: z.number().default(0),
  other: z.number().default(0),
});

const yearlyCapitalRaiseSchema = z.object({
  profit: z.number().default(0),
  depreciation: z.number().default(0),
  newLoan: z.number().default(0),
  transferOfPersonalCapital: z.number().default(0),
  other: z.number().default(0),
});

const financeAssumptionsSchema = z.object({
  year1Revenue: z.number().default(0),
  costRatio: z.number().default(0),
  fullTimeHeadcount: z.number().int().nonnegative().default(0),
  partTimeHeadcount: z.number().int().nonnegative().default(0),
  annualFullTimeCostPerPerson: z.number().default(0),
  annualPartTimeCostPerPerson: z.number().default(0),
  growthRateYear2: z.number().default(0),
  growthRateYear3: z.number().default(0),
  expenseProfile: z.enum(['lean', 'standard', 'aggressive']).default('standard'),
});

const localizedSectionContentSchema = z.object({
  businessConcept: z.string().default(''),
  fukuokaMotivation: z.string().default(''),
  businessOperations: z.string().default(''),
  businessRole: z.string().default(''),
  businessBackground: z.string().default(''),
  suppliersAndCosts: z.string().default(''),
  requiredResources: z.string().default(''),
  profitabilityReason: z.string().default(''),
  timeline: z.array(z.string()).default([]),
});

const localizedContentSchema = z.object({
  'zh-TW': localizedSectionContentSchema.default({}),
  en: localizedSectionContentSchema.default({}),
  ja: localizedSectionContentSchema.default({}),
});

export const caseSchema = z.object({
  id: z.string().default(''),
  createdAt: z.string().datetime({ offset: true }).default(() => new Date().toISOString()),
  updatedAt: z.string().datetime({ offset: true }).default(() => new Date().toISOString()),
  applicantProfile: z.object({
    applicationDate: z.string().default(''),
    fullName: z.string().default(''),
    nameInJapanese: z.string().default(''),
    furigana: z.string().default(''),
    dateOfBirth: z.string().default(''),
    age: z.number().int().nonnegative().nullable().default(null),
    sex: z.enum(['male', 'female', 'unspecified']).default('unspecified'),
    nationalityOrRegion: z.string().default(''),
  }).default({}),
  contactInfo: z.object({
    phoneNumber: z.string().default(''),
    emailAddress: z.string().email().or(z.literal('')).default(''),
    currentAddressPhoneNumber: z.string().default(''),
    contactAddressPhoneNumber: z.string().default(''),
  }).default({}),
  addressInfo: z.object({
    currentAddress: z.string().default(''),
    currentAddressReading: z.string().default(''),
    contactAddress: z.string().default(''),
    contactAddressReading: z.string().default(''),
    businessOfficeAddress: z.string().default(''),
  }).default({}),
  resume: z.object({
    academicHistory: z.array(historyEntrySchema).default([]),
    workHistory: z.array(historyEntrySchema).default([]),
    qualifications: z.array(historyEntrySchema).default([]),
    specialNotes: z.string().default(''),
    dependentsCount: z.number().int().nonnegative().default(0),
    hasSpouse: z.boolean().nullable().default(null),
    supportsSpouse: z.boolean().nullable().default(null),
    photoAsset: z
      .object({
        fileName: z.string(),
        mimeType: z.string(),
        storagePath: z.string(),
      })
      .optional(),
  }).default({}),
  businessProfile: z.object({
    motivation: z.string().default(''),
    role: z.string().default(''),
    background: z.string().default(''),
    plannedFoundingDate: z.string().default(''),
    industryCategory: z.enum(supportedIndustryCategories).nullable().default(null),
    productsOrServices: z.string().default(''),
    capitalInvestment: z.number().nonnegative().default(0),
  }).default({}),
  businessPartners: z.array(z.object({ name: z.string().default('') })).default([]),
  shareholders: z.array(z.object({ name: z.string().default(''), address: z.string().default(''), ownershipRatio: z.number().min(0).max(100).default(0) })).default([]),
  boardMembers: z.array(personSummarySchema).default([]),
  employeePlan: z.object({
    years: z.array(yearlyEmployeePlanSchema).default([
      { yearLabel: 'year1', fullTimeCount: 0, fullTimeSalary: 0, partTimeCount: 0, partTimeSalary: 0 },
      { yearLabel: 'year2', fullTimeCount: 0, fullTimeSalary: 0, partTimeCount: 0, partTimeSalary: 0 },
      { yearLabel: 'year3', fullTimeCount: 0, fullTimeSalary: 0, partTimeCount: 0, partTimeSalary: 0 },
    ]),
  }).default({}),
  businessOutline: z.object({
    summary: z.string().default(''),
    salesMethod: z.string().default(''),
    suppliersAndCosts: z.string().default(''),
    requiredResources: z.string().default(''),
    profitabilityReason: z.string().default(''),
  }).default({}),
  activitySchedule: z.array(z.object({
    phaseKey: z.string().default(''),
    dateLabel: z.string().default(''),
    activity: z.string().default(''),
    necessaryFunds: z.number().default(0),
  })).default([]),
  profitPlan: z.object({
    expectedCorporateFoundingDate: z.string().default(''),
    expectedFiscalYearEndMonth: z.string().default(''),
    assumptions: financeAssumptionsSchema.default({}),
    years: z.object({
      year1: yearlyFinancialValuesSchema,
      year2: yearlyFinancialValuesSchema,
      year3: yearlyFinancialValuesSchema,
    }).default({
      year1: yearlyFinancialValuesSchema.parse({}),
      year2: yearlyFinancialValuesSchema.parse({}),
      year3: yearlyFinancialValuesSchema.parse({}),
    }),
  }).default({}),
  capitalPlan: z.object({
    expectedCorporateFoundingDate: z.string().default(''),
    cashBalanceAtOpening: z.number().default(0),
    expectedFiscalYearEndMonth: z.string().default(''),
    useOfCapital: z.object({
      year1: yearlyCapitalUseSchema,
      year2: yearlyCapitalUseSchema,
      year3: yearlyCapitalUseSchema,
    }).default({
      year1: yearlyCapitalUseSchema.parse({}),
      year2: yearlyCapitalUseSchema.parse({}),
      year3: yearlyCapitalUseSchema.parse({}),
    }),
    raisingCapital: z.object({
      year1: yearlyCapitalRaiseSchema,
      year2: yearlyCapitalRaiseSchema,
      year3: yearlyCapitalRaiseSchema,
    }).default({
      year1: yearlyCapitalRaiseSchema.parse({}),
      year2: yearlyCapitalRaiseSchema.parse({}),
      year3: yearlyCapitalRaiseSchema.parse({}),
    }),
    remainingCapitalBalance: z.object({
      year1: z.number().default(0),
      year2: z.number().default(0),
      year3: z.number().default(0),
    }).default({ year1: 0, year2: 0, year3: 0 }),
  }).default({}),
  caseMetadata: z.object({
    title: z.string().default(''),
    status: z.enum(['draft', 'in_review', 'ready', 'archived']).default('draft'),
    archivedAt: z.string().datetime({ offset: true }).nullable().default(null),
  }).default({}),
  documentLanguage: z.enum(supportedDocumentLanguages).default('ja'),
  localizedContent: localizedContentSchema.default({}),
  generationMetadata: z.object({
    uiLanguage: z.enum(supportedDocumentLanguages).default('en'),
    intakeMode: z.enum(['chat', 'manual']).default('manual'),
    lastGeneratedAt: z.string().datetime({ offset: true }).nullable().default(null),
    unresolvedQuestions: z.array(z.string()).default([]),
    assumedFields: z.array(z.string()).default([]),
  }).default({}),
});

export function createEmptyCaseDraft() {
  return caseSchema.parse({});
}
