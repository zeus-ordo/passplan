export type MessageCatalog = {
  nav: {
    appName: string;
    dashboard: string;
    newCase: string;
  };
  app: {
    footer: (defaultLocale: string) => string;
  };
  actions: {
    startNewCase: string;
    previewFlow: string;
    saveDraft: string;
    continueEditing: string;
    previewDocuments: string;
    exportPackage: string;
  };
  home: {
    kicker: string;
    title: string;
    description: string;
    highlights: Array<{
      title: string;
      description: string;
    }>;
  };
  caseCreation: {
    title: string;
    chooseMode: string;
    chatMode: string;
    manualMode: string;
    targetLanguage: string;
    createCase: string;
    startFromChat: string;
    startFromForm: string;
    businessIdeaPrompt: string;
  };
  editor: {
    title: string;
    applicantInfo: string;
    resume: string;
    businessConcept: string;
    fukuokaMotivation: string;
    businessOperations: string;
    timeline: string;
    financialPlan: string;
    exportReview: string;
    saveApplicantSection: string;
    saveSuccess: string;
    basicApplicantFields: string;
    fullName: string;
    nationalityOrRegion: string;
    phoneNumber: string;
    currentMode: string;
    currentDocumentLanguage: string;
    aiIntakeTitle: string;
    aiIntakeDescription: string;
    aiIntakeAction: string;
    regenerateLanguageDraft: string;
    financeHelpTitle: string;
    financeHelpDescription: string;
    financeHelpSteps: string[];
    financeHelpNote: string;
    financeHelpSections: {
      overview: string;
      workflow: string;
      caution: string;
    };
    financeFieldHints: {
      year1Revenue: string;
      costRatio: string;
      expenseProfile: string;
      businessType: string;
      fullTimeHeadcount: string;
      partTimeHeadcount: string;
      annualFullTimeCostPerPerson: string;
      annualPartTimeCostPerPerson: string;
      growthRateYear2: string;
      growthRateYear3: string;
    };
    applicantFieldHints: {
      fullName: string;
      nameInJapanese: string;
      furigana: string;
      nationalityOrRegion: string;
      dateOfBirth: string;
      phoneNumber: string;
      documentLanguage: string;
    };
    businessFieldHints: {
      businessSummary: string;
      plannedFoundingDate: string;
      productsOrServices: string;
      businessOfficeAddress: string;
      capitalInvestment: string;
      fukuokaMotivation: string;
      salesMethod: string;
      suppliersAndCosts: string;
      requiredResources: string;
      profitabilityReason: string;
    };
    timelineFieldHints: {
      phaseKey: string;
      dateLabel: string;
      activity: string;
      necessaryFunds: string;
    };
  };
  preview: {
    title: string;
    form1: string;
    form12: string;
    form3: string;
  };
  export: {
    title: string;
    docx: string;
    pdf: string;
    bundle: string;
  };
};
