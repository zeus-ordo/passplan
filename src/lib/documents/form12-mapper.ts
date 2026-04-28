import type { CaseDraft } from '@/types/case';

export type Form12TemplateData = {
  applicantName: string;
  applicationDate: string;
  motivation: string;
  role: string;
  background: string;
  plannedFoundingDate: string;
  productsOrServices: string;
  businessOfficeAddress: string;
  capitalInvestment: number;
  businessSummary: string;
  salesMethod: string;
  suppliersAndCosts: string;
  requiredResources: string;
  profitabilityReason: string;
  shareholders: Array<{
    name: string;
    address: string;
    ownershipRatio: number;
  }>;
  boardMembers: Array<{
    name: string;
    nationality: string;
    address: string;
    position: string;
  }>;
  scheduleRows: Array<{
    phaseKey: string;
    dateLabel: string;
    activity: string;
    necessaryFunds: number;
  }>;
  expectedProfits: CaseDraft['profitPlan']['years'];
  capitalPlan: {
    cashBalanceAtOpening: number;
    useOfCapital: CaseDraft['capitalPlan']['useOfCapital'];
    raisingCapital: CaseDraft['capitalPlan']['raisingCapital'];
    remainingCapitalBalance: CaseDraft['capitalPlan']['remainingCapitalBalance'];
  };
  businessPartnersText: string;
  shareholder1Name: string;
  shareholder1Address: string;
  shareholder1OwnershipRatio: number | '';
  shareholder2Name: string;
  shareholder2Address: string;
  shareholder2OwnershipRatio: number | '';
  shareholder3Name: string;
  shareholder3Address: string;
  shareholder3OwnershipRatio: number | '';
  boardMember1Name: string;
  boardMember1Nationality: string;
  boardMember1Address: string;
  boardMember1Position: string;
  applicationStageActivity: string;
  applicationStageFunds: number | '';
  month1Activity: string;
  month1Funds: number | '';
  month2Activity: string;
  month2Funds: number | '';
  month3Activity: string;
  month3Funds: number | '';
  month4Activity: string;
  month4Funds: number | '';
  month5Activity: string;
  month5Funds: number | '';
  month6Activity: string;
  month6Funds: number | '';
  month7Activity: string;
  month7Funds: number | '';
  month8Activity: string;
  month8Funds: number | '';
  month9Activity: string;
  month9Funds: number | '';
  month10Activity: string;
  month10Funds: number | '';
  month11Activity: string;
  month11Funds: number | '';
  month12Activity: string;
  month12Funds: number | '';
  expectedCorporateFoundingDate: string;
  year1Sales: number;
  year2Sales: number;
  year3Sales: number;
  year1CostOfGoodsSold: number;
  year2CostOfGoodsSold: number;
  year3CostOfGoodsSold: number;
  year1GrossProfit: number;
  year2GrossProfit: number;
  year3GrossProfit: number;
  year1SellingGeneralAdministrativeExpenses: number;
  year2SellingGeneralAdministrativeExpenses: number;
  year3SellingGeneralAdministrativeExpenses: number;
  year1RealEstate: number;
  year2RealEstate: number;
  year3RealEstate: number;
  year1FacilityEquipment: number;
  year2FacilityEquipment: number;
  year3FacilityEquipment: number;
  year1LoanRepayment: number;
  year2LoanRepayment: number;
  year3LoanRepayment: number;
  year1CapitalOther: number;
  year2CapitalOther: number;
  year3CapitalOther: number;
  year1Profit: number;
  year2Profit: number;
  year3Profit: number;
  year1Depreciation: number;
  year2Depreciation: number;
  year3Depreciation: number;
  year1NewLoan: number;
  year2NewLoan: number;
  year3NewLoan: number;
  year1TransferOfPersonalCapital: number;
  year2TransferOfPersonalCapital: number;
  year3TransferOfPersonalCapital: number;
  year1RaisingOther: number;
  year2RaisingOther: number;
  year3RaisingOther: number;
  year1RemainingCapitalBalance: number;
  year2RemainingCapitalBalance: number;
  year3RemainingCapitalBalance: number;
  year1RentUtilitiesInternet: number;
  year2RentUtilitiesInternet: number;
  year3RentUtilitiesInternet: number;
  year1AdvertisingExpense: number;
  year2AdvertisingExpense: number;
  year3AdvertisingExpense: number;
  year1BusinessConsignmentExpense: number;
  year2BusinessConsignmentExpense: number;
  year3BusinessConsignmentExpense: number;
  year1SuppliesExpense: number;
  year2SuppliesExpense: number;
  year3SuppliesExpense: number;
  year1TravelTransportationExpense: number;
  year2TravelTransportationExpense: number;
  year3TravelTransportationExpense: number;
  year1DirectorSalary: number;
  year2DirectorSalary: number;
  year3DirectorSalary: number;
  year1EmployeeSalary: number;
  year2EmployeeSalary: number;
  year3EmployeeSalary: number;
  year1LegalWelfareExpense: number;
  year2LegalWelfareExpense: number;
  year3LegalWelfareExpense: number;
  year1OtherExpense: number;
  year2OtherExpense: number;
  year3OtherExpense: number;
  year1OperatingProfit: number;
  year2OperatingProfit: number;
  year3OperatingProfit: number;
  year1ProfitAfterTaxes: number;
  year2ProfitAfterTaxes: number;
  year3ProfitAfterTaxes: number;
};

export function mapCaseToForm12Template(input: CaseDraft): Form12TemplateData {
  const [shareholder1, shareholder2, shareholder3] = input.shareholders;
  const [boardMember1] = input.boardMembers;
  const scheduleByPhase = new Map(input.activitySchedule.map((row) => [row.phaseKey, row]));
  const applicationStage = scheduleByPhase.get('application') ?? input.activitySchedule[0];
  const month1 = scheduleByPhase.get('month1') ?? input.activitySchedule[1] ?? input.activitySchedule[0];
  const month2 = scheduleByPhase.get('month2') ?? input.activitySchedule[2] ?? input.activitySchedule[1];
  const month3 = scheduleByPhase.get('month3') ?? input.activitySchedule[3] ?? input.activitySchedule[2];
  const month4 = scheduleByPhase.get('month4') ?? input.activitySchedule[4] ?? input.activitySchedule[3];
  const month5 = scheduleByPhase.get('month5') ?? input.activitySchedule[5] ?? input.activitySchedule[4];
  const month6 = scheduleByPhase.get('month6') ?? input.activitySchedule[6] ?? input.activitySchedule[5];
  const month7 = scheduleByPhase.get('month7') ?? input.activitySchedule[7] ?? input.activitySchedule[6];
  const month8 = scheduleByPhase.get('month8') ?? input.activitySchedule[8] ?? input.activitySchedule[7];
  const month9 = scheduleByPhase.get('month9') ?? input.activitySchedule[9] ?? input.activitySchedule[8];
  const month10 = scheduleByPhase.get('month10') ?? input.activitySchedule[10] ?? input.activitySchedule[9];
  const month11 = scheduleByPhase.get('month11') ?? input.activitySchedule[11] ?? input.activitySchedule[10];
  const month12 = scheduleByPhase.get('month12') ?? input.activitySchedule[12] ?? input.activitySchedule[11];
  const year1 = input.profitPlan.years.year1;
  const year2 = input.profitPlan.years.year2;
  const year3 = input.profitPlan.years.year3;
  const capitalYear1 = input.capitalPlan.useOfCapital.year1;
  const capitalYear2 = input.capitalPlan.useOfCapital.year2;
  const capitalYear3 = input.capitalPlan.useOfCapital.year3;
  const raisingYear1 = input.capitalPlan.raisingCapital.year1;
  const raisingYear2 = input.capitalPlan.raisingCapital.year2;
  const raisingYear3 = input.capitalPlan.raisingCapital.year3;

  return {
    applicantName: input.applicantProfile.fullName,
    applicationDate: input.applicantProfile.applicationDate,
    motivation: input.businessProfile.motivation,
    role: input.businessProfile.role,
    background: input.businessProfile.background,
    plannedFoundingDate: input.businessProfile.plannedFoundingDate,
    productsOrServices: input.businessProfile.productsOrServices,
    businessOfficeAddress: input.addressInfo.businessOfficeAddress,
    capitalInvestment: input.businessProfile.capitalInvestment,
    businessSummary: input.businessOutline.summary,
    salesMethod: input.businessOutline.salesMethod,
    suppliersAndCosts: input.businessOutline.suppliersAndCosts,
    requiredResources: input.businessOutline.requiredResources,
    profitabilityReason: input.businessOutline.profitabilityReason,
    shareholders: input.shareholders.map((shareholder) => ({
      name: shareholder.name,
      address: shareholder.address,
      ownershipRatio: shareholder.ownershipRatio,
    })),
    boardMembers: input.boardMembers.map((member) => ({
      name: member.name,
      nationality: member.nationality,
      address: member.address,
      position: member.position,
    })),
    scheduleRows: input.activitySchedule.map((row) => ({
      phaseKey: row.phaseKey,
      dateLabel: row.dateLabel,
      activity: row.activity,
      necessaryFunds: row.necessaryFunds,
    })),
    expectedProfits: input.profitPlan.years,
    capitalPlan: {
      cashBalanceAtOpening: input.capitalPlan.cashBalanceAtOpening,
      useOfCapital: input.capitalPlan.useOfCapital,
      raisingCapital: input.capitalPlan.raisingCapital,
      remainingCapitalBalance: input.capitalPlan.remainingCapitalBalance,
    },
    businessPartnersText: input.businessPartners.map((partner) => partner.name).join(', '),
    shareholder1Name: shareholder1?.name ?? '',
    shareholder1Address: shareholder1?.address ?? '',
    shareholder1OwnershipRatio: shareholder1?.ownershipRatio ?? '',
    shareholder2Name: shareholder2?.name ?? '',
    shareholder2Address: shareholder2?.address ?? '',
    shareholder2OwnershipRatio: shareholder2?.ownershipRatio ?? '',
    shareholder3Name: shareholder3?.name ?? '',
    shareholder3Address: shareholder3?.address ?? '',
    shareholder3OwnershipRatio: shareholder3?.ownershipRatio ?? '',
    boardMember1Name: boardMember1?.name ?? '',
    boardMember1Nationality: boardMember1?.nationality ?? '',
    boardMember1Address: boardMember1?.address ?? '',
    boardMember1Position: boardMember1?.position ?? '',
    applicationStageActivity: applicationStage?.activity ?? '',
    applicationStageFunds: applicationStage?.necessaryFunds ?? '',
    month1Activity: month1?.activity ?? '',
    month1Funds: month1?.necessaryFunds ?? '',
    month2Activity: month2?.activity ?? '',
    month2Funds: month2?.necessaryFunds ?? '',
    month3Activity: month3?.activity ?? '',
    month3Funds: month3?.necessaryFunds ?? '',
    month4Activity: month4?.activity ?? '',
    month4Funds: month4?.necessaryFunds ?? '',
    month5Activity: month5?.activity ?? '',
    month5Funds: month5?.necessaryFunds ?? '',
    month6Activity: month6?.activity ?? '',
    month6Funds: month6?.necessaryFunds ?? '',
    month7Activity: month7?.activity ?? '',
    month7Funds: month7?.necessaryFunds ?? '',
    month8Activity: month8?.activity ?? '',
    month8Funds: month8?.necessaryFunds ?? '',
    month9Activity: month9?.activity ?? '',
    month9Funds: month9?.necessaryFunds ?? '',
    month10Activity: month10?.activity ?? '',
    month10Funds: month10?.necessaryFunds ?? '',
    month11Activity: month11?.activity ?? '',
    month11Funds: month11?.necessaryFunds ?? '',
    month12Activity: month12?.activity ?? '',
    month12Funds: month12?.necessaryFunds ?? '',
    expectedCorporateFoundingDate: input.profitPlan.expectedCorporateFoundingDate,
    year1Sales: year1.sales,
    year2Sales: year2.sales,
    year3Sales: year3.sales,
    year1CostOfGoodsSold: year1.costOfGoodsSold,
    year2CostOfGoodsSold: year2.costOfGoodsSold,
    year3CostOfGoodsSold: year3.costOfGoodsSold,
    year1GrossProfit: year1.grossProfit,
    year2GrossProfit: year2.grossProfit,
    year3GrossProfit: year3.grossProfit,
    year1SellingGeneralAdministrativeExpenses: year1.sellingGeneralAdministrativeExpenses,
    year2SellingGeneralAdministrativeExpenses: year2.sellingGeneralAdministrativeExpenses,
    year3SellingGeneralAdministrativeExpenses: year3.sellingGeneralAdministrativeExpenses,
    year1RealEstate: capitalYear1.realEstate,
    year2RealEstate: capitalYear2.realEstate,
    year3RealEstate: capitalYear3.realEstate,
    year1FacilityEquipment: capitalYear1.facilityEquipment,
    year2FacilityEquipment: capitalYear2.facilityEquipment,
    year3FacilityEquipment: capitalYear3.facilityEquipment,
    year1LoanRepayment: capitalYear1.loanRepayment,
    year2LoanRepayment: capitalYear2.loanRepayment,
    year3LoanRepayment: capitalYear3.loanRepayment,
    year1CapitalOther: capitalYear1.other,
    year2CapitalOther: capitalYear2.other,
    year3CapitalOther: capitalYear3.other,
    year1Profit: raisingYear1.profit,
    year2Profit: raisingYear2.profit,
    year3Profit: raisingYear3.profit,
    year1Depreciation: raisingYear1.depreciation,
    year2Depreciation: raisingYear2.depreciation,
    year3Depreciation: raisingYear3.depreciation,
    year1NewLoan: raisingYear1.newLoan,
    year2NewLoan: raisingYear2.newLoan,
    year3NewLoan: raisingYear3.newLoan,
    year1TransferOfPersonalCapital: raisingYear1.transferOfPersonalCapital,
    year2TransferOfPersonalCapital: raisingYear2.transferOfPersonalCapital,
    year3TransferOfPersonalCapital: raisingYear3.transferOfPersonalCapital,
    year1RaisingOther: raisingYear1.other,
    year2RaisingOther: raisingYear2.other,
    year3RaisingOther: raisingYear3.other,
    year1RemainingCapitalBalance: input.capitalPlan.remainingCapitalBalance.year1,
    year2RemainingCapitalBalance: input.capitalPlan.remainingCapitalBalance.year2,
    year3RemainingCapitalBalance: input.capitalPlan.remainingCapitalBalance.year3,
    year1RentUtilitiesInternet: year1.rentUtilitiesInternet,
    year2RentUtilitiesInternet: year2.rentUtilitiesInternet,
    year3RentUtilitiesInternet: year3.rentUtilitiesInternet,
    year1AdvertisingExpense: year1.advertisingExpense,
    year2AdvertisingExpense: year2.advertisingExpense,
    year3AdvertisingExpense: year3.advertisingExpense,
    year1BusinessConsignmentExpense: year1.businessConsignmentExpense,
    year2BusinessConsignmentExpense: year2.businessConsignmentExpense,
    year3BusinessConsignmentExpense: year3.businessConsignmentExpense,
    year1SuppliesExpense: year1.suppliesExpense,
    year2SuppliesExpense: year2.suppliesExpense,
    year3SuppliesExpense: year3.suppliesExpense,
    year1TravelTransportationExpense: year1.travelTransportationExpense,
    year2TravelTransportationExpense: year2.travelTransportationExpense,
    year3TravelTransportationExpense: year3.travelTransportationExpense,
    year1DirectorSalary: year1.directorSalary,
    year2DirectorSalary: year2.directorSalary,
    year3DirectorSalary: year3.directorSalary,
    year1EmployeeSalary: year1.employeeSalary,
    year2EmployeeSalary: year2.employeeSalary,
    year3EmployeeSalary: year3.employeeSalary,
    year1LegalWelfareExpense: year1.legalWelfareExpense,
    year2LegalWelfareExpense: year2.legalWelfareExpense,
    year3LegalWelfareExpense: year3.legalWelfareExpense,
    year1OtherExpense: year1.otherExpense,
    year2OtherExpense: year2.otherExpense,
    year3OtherExpense: year3.otherExpense,
    year1OperatingProfit: year1.operatingProfit,
    year2OperatingProfit: year2.operatingProfit,
    year3OperatingProfit: year3.operatingProfit,
    year1ProfitAfterTaxes: year1.profitAfterTaxes,
    year2ProfitAfterTaxes: year2.profitAfterTaxes,
    year3ProfitAfterTaxes: year3.profitAfterTaxes,
  };
}
