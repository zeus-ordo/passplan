$ErrorActionPreference = 'Stop'

function Append-ToParagraph {
  param(
    [Parameter(Mandatory = $true)] $Document,
    [Parameter(Mandatory = $true)] [int] $ParagraphIndex,
    [Parameter(Mandatory = $true)] [string] $Placeholder
  )

  $range = $Document.Paragraphs.Item($ParagraphIndex).Range
  $range.Collapse(0)
  $range.InsertAfter(" {$Placeholder}")
}

function Append-ToCell {
  param(
    [Parameter(Mandatory = $true)] $Table,
    [Parameter(Mandatory = $true)] [int] $Row,
    [Parameter(Mandatory = $true)] [int] $Column,
    [Parameter(Mandatory = $true)] [string] $Placeholder,
    [switch] $Replace
  )

  $cellRange = $Table.Cell($Row, $Column).Range
  $cellRange.End = $cellRange.End - 1
  if ($Replace) {
    $cellRange.Text = $Placeholder
  }
  else {
    $existing = $cellRange.Text.Trim()
    if ([string]::IsNullOrWhiteSpace($existing)) {
      $cellRange.Text = $Placeholder
    }
    else {
      $cellRange.Text = "$existing`n$Placeholder"
    }
  }
}

$root = 'C:\Users\Zues\Desktop\passplan\templates'
$word = New-Object -ComObject Word.Application
$word.Visible = $false

try {
  Copy-Item (Join-Path $root 'official-form1.docx') (Join-Path $root 'form1.docx') -Force
  Copy-Item (Join-Path $root 'official-form1-2.docx') (Join-Path $root 'form1-2.docx') -Force
  Copy-Item (Join-Path $root 'official-form3.docx') (Join-Path $root 'form3.docx') -Force

  $form1 = $word.Documents.Open((Join-Path $root 'form1.docx'))
  Append-ToParagraph -Document $form1 -ParagraphIndex 4 -Placeholder '{applicationDate}'
  Append-ToParagraph -Document $form1 -ParagraphIndex 9 -Placeholder '{nationalityOrRegion}'
  Append-ToParagraph -Document $form1 -ParagraphIndex 11 -Placeholder '{address}'
  Append-ToParagraph -Document $form1 -ParagraphIndex 13 -Placeholder '{phoneNumber}'
  Append-ToParagraph -Document $form1 -ParagraphIndex 14 -Placeholder '{emailAddress}'
  Append-ToParagraph -Document $form1 -ParagraphIndex 16 -Placeholder '{applicantName}'
  $form1.Save()
  $form1.Close()

  $form12 = $word.Documents.Open((Join-Path $root 'form1-2.docx'))
  Append-ToParagraph -Document $form12 -ParagraphIndex 5 -Placeholder '{applicationDate}'
  Append-ToParagraph -Document $form12 -ParagraphIndex 7 -Placeholder '{applicantName}'

  $table1 = $form12.Tables.Item(1)
  Append-ToCell -Table $table1 -Row 1 -Column 1 -Placeholder '{motivation}'
  Append-ToCell -Table $table1 -Row 2 -Column 1 -Placeholder '{role}'
  Append-ToCell -Table $table1 -Row 3 -Column 1 -Placeholder '{background}'
  Append-ToCell -Table $table1 -Row 4 -Column 1 -Placeholder '{businessPartnersText}'
  Append-ToCell -Table $table1 -Row 6 -Column 2 -Placeholder '{plannedFoundingDate}'
  Append-ToCell -Table $table1 -Row 8 -Column 2 -Placeholder '{productsOrServices}'
  Append-ToCell -Table $table1 -Row 9 -Column 2 -Placeholder '{businessOfficeAddress}'
  Append-ToCell -Table $table1 -Row 10 -Column 2 -Placeholder '{capitalInvestment}'
  Append-ToCell -Table $table1 -Row 12 -Column 2 -Placeholder '{shareholder1Name}' -Replace
  Append-ToCell -Table $table1 -Row 12 -Column 3 -Placeholder '{shareholder1Address}' -Replace
  Append-ToCell -Table $table1 -Row 12 -Column 4 -Placeholder '{shareholder1OwnershipRatio}' -Replace
  Append-ToCell -Table $table1 -Row 13 -Column 2 -Placeholder '{shareholder2Name}' -Replace
  Append-ToCell -Table $table1 -Row 13 -Column 3 -Placeholder '{shareholder2Address}' -Replace
  Append-ToCell -Table $table1 -Row 13 -Column 4 -Placeholder '{shareholder2OwnershipRatio}' -Replace
  Append-ToCell -Table $table1 -Row 14 -Column 2 -Placeholder '{shareholder3Name}' -Replace
  Append-ToCell -Table $table1 -Row 14 -Column 3 -Placeholder '{shareholder3Address}' -Replace
  Append-ToCell -Table $table1 -Row 14 -Column 4 -Placeholder '{shareholder3OwnershipRatio}' -Replace
  Append-ToCell -Table $table1 -Row 16 -Column 2 -Placeholder '{boardMember1Name}' -Replace
  Append-ToCell -Table $table1 -Row 16 -Column 3 -Placeholder '{boardMember1Nationality}' -Replace
  Append-ToCell -Table $table1 -Row 17 -Column 2 -Placeholder '{boardMember1Address}' -Replace
  Append-ToCell -Table $table1 -Row 17 -Column 3 -Placeholder '{boardMember1Position}' -Replace

  $table2 = $form12.Tables.Item(2)
  Append-ToCell -Table $table2 -Row 2 -Column 1 -Placeholder '{businessSummary}' -Replace
  Append-ToCell -Table $table2 -Row 4 -Column 1 -Placeholder '{salesMethod}' -Replace
  Append-ToCell -Table $table2 -Row 6 -Column 1 -Placeholder '{suppliersAndCosts}' -Replace
  Append-ToCell -Table $table2 -Row 8 -Column 1 -Placeholder '{requiredResources}' -Replace
  Append-ToCell -Table $table2 -Row 10 -Column 1 -Placeholder '{profitabilityReason}' -Replace

  $table3 = $form12.Tables.Item(3)
  Append-ToCell -Table $table3 -Row 2 -Column 2 -Placeholder '{applicationStageActivity}' -Replace
  Append-ToCell -Table $table3 -Row 2 -Column 3 -Placeholder '{applicationStageFunds}' -Replace
  Append-ToCell -Table $table3 -Row 3 -Column 2 -Placeholder '{month1Activity}' -Replace
  Append-ToCell -Table $table3 -Row 3 -Column 3 -Placeholder '{month1Funds}' -Replace
  Append-ToCell -Table $table3 -Row 4 -Column 2 -Placeholder '{month2Activity}' -Replace
  Append-ToCell -Table $table3 -Row 4 -Column 3 -Placeholder '{month2Funds}' -Replace
  Append-ToCell -Table $table3 -Row 5 -Column 2 -Placeholder '{month3Activity}' -Replace
  Append-ToCell -Table $table3 -Row 5 -Column 3 -Placeholder '{month3Funds}' -Replace
  Append-ToCell -Table $table3 -Row 6 -Column 2 -Placeholder '{month4Activity}' -Replace
  Append-ToCell -Table $table3 -Row 6 -Column 3 -Placeholder '{month4Funds}' -Replace
  Append-ToCell -Table $table3 -Row 7 -Column 2 -Placeholder '{month5Activity}' -Replace
  Append-ToCell -Table $table3 -Row 7 -Column 3 -Placeholder '{month5Funds}' -Replace
  Append-ToCell -Table $table3 -Row 8 -Column 2 -Placeholder '{month6Activity}' -Replace
  Append-ToCell -Table $table3 -Row 8 -Column 3 -Placeholder '{month6Funds}' -Replace
  Append-ToCell -Table $table3 -Row 10 -Column 2 -Placeholder '{month7Activity}' -Replace
  Append-ToCell -Table $table3 -Row 10 -Column 3 -Placeholder '{month7Funds}' -Replace
  Append-ToCell -Table $table3 -Row 11 -Column 2 -Placeholder '{month8Activity}' -Replace
  Append-ToCell -Table $table3 -Row 11 -Column 3 -Placeholder '{month8Funds}' -Replace
  Append-ToCell -Table $table3 -Row 12 -Column 2 -Placeholder '{month9Activity}' -Replace
  Append-ToCell -Table $table3 -Row 12 -Column 3 -Placeholder '{month9Funds}' -Replace
  Append-ToCell -Table $table3 -Row 13 -Column 2 -Placeholder '{month10Activity}' -Replace
  Append-ToCell -Table $table3 -Row 13 -Column 3 -Placeholder '{month10Funds}' -Replace
  Append-ToCell -Table $table3 -Row 14 -Column 2 -Placeholder '{month11Activity}' -Replace
  Append-ToCell -Table $table3 -Row 14 -Column 3 -Placeholder '{month11Funds}' -Replace
  Append-ToCell -Table $table3 -Row 15 -Column 2 -Placeholder '{month12Activity}' -Replace
  Append-ToCell -Table $table3 -Row 15 -Column 3 -Placeholder '{month12Funds}' -Replace

  $table4 = $form12.Tables.Item(4)
  Append-ToCell -Table $table4 -Row 1 -Column 2 -Placeholder '{expectedCorporateFoundingDate}' -Replace
  Append-ToCell -Table $table4 -Row 3 -Column 2 -Placeholder '{year1Sales}' -Replace
  Append-ToCell -Table $table4 -Row 3 -Column 3 -Placeholder '{year2Sales}' -Replace
  Append-ToCell -Table $table4 -Row 3 -Column 4 -Placeholder '{year3Sales}' -Replace
  Append-ToCell -Table $table4 -Row 7 -Column 2 -Placeholder '{year1CostOfGoodsSold}' -Replace
  Append-ToCell -Table $table4 -Row 7 -Column 3 -Placeholder '{year2CostOfGoodsSold}' -Replace
  Append-ToCell -Table $table4 -Row 7 -Column 4 -Placeholder '{year3CostOfGoodsSold}' -Replace
  Append-ToCell -Table $table4 -Row 11 -Column 2 -Placeholder '{year1GrossProfit}' -Replace
  Append-ToCell -Table $table4 -Row 11 -Column 3 -Placeholder '{year2GrossProfit}' -Replace
  Append-ToCell -Table $table4 -Row 11 -Column 4 -Placeholder '{year3GrossProfit}' -Replace
  Append-ToCell -Table $table4 -Row 12 -Column 2 -Placeholder '{year1SellingGeneralAdministrativeExpenses}' -Replace
  Append-ToCell -Table $table4 -Row 12 -Column 3 -Placeholder '{year2SellingGeneralAdministrativeExpenses}' -Replace
  Append-ToCell -Table $table4 -Row 12 -Column 4 -Placeholder '{year3SellingGeneralAdministrativeExpenses}' -Replace
  Append-ToCell -Table $table4 -Row 13 -Column 2 -Placeholder '{year1RentUtilitiesInternet}' -Replace
  Append-ToCell -Table $table4 -Row 13 -Column 3 -Placeholder '{year2RentUtilitiesInternet}' -Replace
  Append-ToCell -Table $table4 -Row 13 -Column 4 -Placeholder '{year3RentUtilitiesInternet}' -Replace
  Append-ToCell -Table $table4 -Row 14 -Column 2 -Placeholder '{year1AdvertisingExpense}' -Replace
  Append-ToCell -Table $table4 -Row 14 -Column 3 -Placeholder '{year2AdvertisingExpense}' -Replace
  Append-ToCell -Table $table4 -Row 14 -Column 4 -Placeholder '{year3AdvertisingExpense}' -Replace
  Append-ToCell -Table $table4 -Row 15 -Column 2 -Placeholder '{year1BusinessConsignmentExpense}' -Replace
  Append-ToCell -Table $table4 -Row 15 -Column 3 -Placeholder '{year2BusinessConsignmentExpense}' -Replace
  Append-ToCell -Table $table4 -Row 15 -Column 4 -Placeholder '{year3BusinessConsignmentExpense}' -Replace
  Append-ToCell -Table $table4 -Row 16 -Column 2 -Placeholder '{year1SuppliesExpense}' -Replace
  Append-ToCell -Table $table4 -Row 16 -Column 3 -Placeholder '{year2SuppliesExpense}' -Replace
  Append-ToCell -Table $table4 -Row 16 -Column 4 -Placeholder '{year3SuppliesExpense}' -Replace
  Append-ToCell -Table $table4 -Row 17 -Column 2 -Placeholder '{year1TravelTransportationExpense}' -Replace
  Append-ToCell -Table $table4 -Row 17 -Column 3 -Placeholder '{year2TravelTransportationExpense}' -Replace
  Append-ToCell -Table $table4 -Row 17 -Column 4 -Placeholder '{year3TravelTransportationExpense}' -Replace
  Append-ToCell -Table $table4 -Row 18 -Column 2 -Placeholder '{year1DirectorSalary}' -Replace
  Append-ToCell -Table $table4 -Row 18 -Column 3 -Placeholder '{year2DirectorSalary}' -Replace
  Append-ToCell -Table $table4 -Row 18 -Column 4 -Placeholder '{year3DirectorSalary}' -Replace
  Append-ToCell -Table $table4 -Row 19 -Column 2 -Placeholder '{year1EmployeeSalary}' -Replace
  Append-ToCell -Table $table4 -Row 19 -Column 3 -Placeholder '{year2EmployeeSalary}' -Replace
  Append-ToCell -Table $table4 -Row 19 -Column 4 -Placeholder '{year3EmployeeSalary}' -Replace
  Append-ToCell -Table $table4 -Row 20 -Column 2 -Placeholder '{year1LegalWelfareExpense}' -Replace
  Append-ToCell -Table $table4 -Row 20 -Column 3 -Placeholder '{year2LegalWelfareExpense}' -Replace
  Append-ToCell -Table $table4 -Row 20 -Column 4 -Placeholder '{year3LegalWelfareExpense}' -Replace
  Append-ToCell -Table $table4 -Row 21 -Column 2 -Placeholder '{year1OtherExpense}' -Replace
  Append-ToCell -Table $table4 -Row 21 -Column 3 -Placeholder '{year2OtherExpense}' -Replace
  Append-ToCell -Table $table4 -Row 21 -Column 4 -Placeholder '{year3OtherExpense}' -Replace
  Append-ToCell -Table $table4 -Row 22 -Column 2 -Placeholder '{year1OperatingProfit}' -Replace
  Append-ToCell -Table $table4 -Row 22 -Column 3 -Placeholder '{year2OperatingProfit}' -Replace
  Append-ToCell -Table $table4 -Row 22 -Column 4 -Placeholder '{year3OperatingProfit}' -Replace
  Append-ToCell -Table $table4 -Row 23 -Column 2 -Placeholder '{year1ProfitAfterTaxes}' -Replace
  Append-ToCell -Table $table4 -Row 23 -Column 3 -Placeholder '{year2ProfitAfterTaxes}' -Replace
  Append-ToCell -Table $table4 -Row 23 -Column 4 -Placeholder '{year3ProfitAfterTaxes}' -Replace

  $table5 = $form12.Tables.Item(5)
  Append-ToCell -Table $table5 -Row 2 -Column 3 -Placeholder '{year1RealEstate}' -Replace
  Append-ToCell -Table $table5 -Row 2 -Column 4 -Placeholder '{year2RealEstate}' -Replace
  Append-ToCell -Table $table5 -Row 2 -Column 5 -Placeholder '{year3RealEstate}' -Replace
  Append-ToCell -Table $table5 -Row 3 -Column 3 -Placeholder '{year1FacilityEquipment}' -Replace
  Append-ToCell -Table $table5 -Row 3 -Column 4 -Placeholder '{year2FacilityEquipment}' -Replace
  Append-ToCell -Table $table5 -Row 3 -Column 5 -Placeholder '{year3FacilityEquipment}' -Replace
  Append-ToCell -Table $table5 -Row 4 -Column 3 -Placeholder '{year1LoanRepayment}' -Replace
  Append-ToCell -Table $table5 -Row 4 -Column 4 -Placeholder '{year2LoanRepayment}' -Replace
  Append-ToCell -Table $table5 -Row 4 -Column 5 -Placeholder '{year3LoanRepayment}' -Replace
  Append-ToCell -Table $table5 -Row 5 -Column 3 -Placeholder '{year1CapitalOther}' -Replace
  Append-ToCell -Table $table5 -Row 5 -Column 4 -Placeholder '{year2CapitalOther}' -Replace
  Append-ToCell -Table $table5 -Row 5 -Column 5 -Placeholder '{year3CapitalOther}' -Replace
  Append-ToCell -Table $table5 -Row 6 -Column 3 -Placeholder '{year1Profit}' -Replace
  Append-ToCell -Table $table5 -Row 6 -Column 4 -Placeholder '{year2Profit}' -Replace
  Append-ToCell -Table $table5 -Row 6 -Column 5 -Placeholder '{year3Profit}' -Replace
  Append-ToCell -Table $table5 -Row 7 -Column 3 -Placeholder '{year1Depreciation}' -Replace
  Append-ToCell -Table $table5 -Row 7 -Column 4 -Placeholder '{year2Depreciation}' -Replace
  Append-ToCell -Table $table5 -Row 7 -Column 5 -Placeholder '{year3Depreciation}' -Replace
  Append-ToCell -Table $table5 -Row 8 -Column 3 -Placeholder '{year1NewLoan}' -Replace
  Append-ToCell -Table $table5 -Row 8 -Column 4 -Placeholder '{year2NewLoan}' -Replace
  Append-ToCell -Table $table5 -Row 8 -Column 5 -Placeholder '{year3NewLoan}' -Replace
  Append-ToCell -Table $table5 -Row 9 -Column 3 -Placeholder '{year1TransferOfPersonalCapital}' -Replace
  Append-ToCell -Table $table5 -Row 9 -Column 4 -Placeholder '{year2TransferOfPersonalCapital}' -Replace
  Append-ToCell -Table $table5 -Row 9 -Column 5 -Placeholder '{year3TransferOfPersonalCapital}' -Replace
  Append-ToCell -Table $table5 -Row 10 -Column 3 -Placeholder '{year1RaisingOther}' -Replace
  Append-ToCell -Table $table5 -Row 10 -Column 4 -Placeholder '{year2RaisingOther}' -Replace
  Append-ToCell -Table $table5 -Row 10 -Column 5 -Placeholder '{year3RaisingOther}' -Replace
  Append-ToCell -Table $table5 -Row 11 -Column 2 -Placeholder '{year1RemainingCapitalBalance}' -Replace
  Append-ToCell -Table $table5 -Row 11 -Column 3 -Placeholder '{year2RemainingCapitalBalance}' -Replace
  Append-ToCell -Table $table5 -Row 11 -Column 4 -Placeholder '{year3RemainingCapitalBalance}' -Replace
  $form12.Save()
  $form12.Close()

  $form3 = $word.Documents.Open((Join-Path $root 'form3.docx'))
  $tableA = $form3.Tables.Item(1)
  Append-ToCell -Table $tableA -Row 1 -Column 2 -Placeholder '{currentDate}'
  Append-ToCell -Table $tableA -Row 2 -Column 2 -Placeholder '{furigana}' -Replace
  Append-ToCell -Table $tableA -Row 3 -Column 1 -Placeholder '{nameInJapanese}'
  Append-ToCell -Table $tableA -Row 4 -Column 2 -Placeholder '{dateOfBirth}' -Replace
  Append-ToCell -Table $tableA -Row 6 -Column 2 -Placeholder '{currentPhoneNumber}' -Replace
  Append-ToCell -Table $tableA -Row 7 -Column 2 -Placeholder '{currentAddress}' -Replace
  Append-ToCell -Table $tableA -Row 8 -Column 2 -Placeholder '{currentAddressReading}' -Replace
  Append-ToCell -Table $tableA -Row 9 -Column 2 -Placeholder '{contactPhoneNumber}' -Replace
  Append-ToCell -Table $tableA -Row 10 -Column 2 -Placeholder '{contactAddress}' -Replace
  Append-ToCell -Table $tableA -Row 11 -Column 2 -Placeholder '{contactAddressReading}' -Replace

  $tableB = $form3.Tables.Item(2)
  Append-ToCell -Table $tableB -Row 2 -Column 1 -Placeholder '{{academicYear1}}' -Replace
  Append-ToCell -Table $tableB -Row 2 -Column 2 -Placeholder '{{academicMonth1}}' -Replace
  Append-ToCell -Table $tableB -Row 2 -Column 3 -Placeholder '{{academicContent1}}' -Replace
  Append-ToCell -Table $tableB -Row 3 -Column 1 -Placeholder '{{academicYear2}}' -Replace
  Append-ToCell -Table $tableB -Row 3 -Column 2 -Placeholder '{{academicMonth2}}' -Replace
  Append-ToCell -Table $tableB -Row 3 -Column 3 -Placeholder '{{academicContent2}}' -Replace
  Append-ToCell -Table $tableB -Row 4 -Column 1 -Placeholder '{{academicYear3}}' -Replace
  Append-ToCell -Table $tableB -Row 4 -Column 2 -Placeholder '{{academicMonth3}}' -Replace
  Append-ToCell -Table $tableB -Row 4 -Column 3 -Placeholder '{{academicContent3}}' -Replace
  Append-ToCell -Table $tableB -Row 5 -Column 1 -Placeholder '{{academicYear4}}' -Replace
  Append-ToCell -Table $tableB -Row 5 -Column 2 -Placeholder '{{academicMonth4}}' -Replace
  Append-ToCell -Table $tableB -Row 5 -Column 3 -Placeholder '{{academicContent4}}' -Replace
  Append-ToCell -Table $tableB -Row 6 -Column 1 -Placeholder '{{academicYear5}}' -Replace
  Append-ToCell -Table $tableB -Row 6 -Column 2 -Placeholder '{{academicMonth5}}' -Replace
  Append-ToCell -Table $tableB -Row 6 -Column 3 -Placeholder '{{academicContent5}}' -Replace
  Append-ToCell -Table $tableB -Row 7 -Column 1 -Placeholder '{{academicYear6}}' -Replace
  Append-ToCell -Table $tableB -Row 7 -Column 2 -Placeholder '{{academicMonth6}}' -Replace
  Append-ToCell -Table $tableB -Row 7 -Column 3 -Placeholder '{{academicContent6}}' -Replace

  $tableC = $form3.Tables.Item(3)
  Append-ToCell -Table $tableC -Row 2 -Column 1 -Placeholder '{{workYear1}}' -Replace
  Append-ToCell -Table $tableC -Row 2 -Column 2 -Placeholder '{{workMonth1}}' -Replace
  Append-ToCell -Table $tableC -Row 2 -Column 3 -Placeholder '{{workContent1}}' -Replace
  Append-ToCell -Table $tableC -Row 3 -Column 1 -Placeholder '{{workYear2}}' -Replace
  Append-ToCell -Table $tableC -Row 3 -Column 2 -Placeholder '{{workMonth2}}' -Replace
  Append-ToCell -Table $tableC -Row 3 -Column 3 -Placeholder '{{workContent2}}' -Replace
  Append-ToCell -Table $tableC -Row 4 -Column 1 -Placeholder '{{workYear3}}' -Replace
  Append-ToCell -Table $tableC -Row 4 -Column 2 -Placeholder '{{workMonth3}}' -Replace
  Append-ToCell -Table $tableC -Row 4 -Column 3 -Placeholder '{{workContent3}}' -Replace
  Append-ToCell -Table $tableC -Row 5 -Column 1 -Placeholder '{{workYear4}}' -Replace
  Append-ToCell -Table $tableC -Row 5 -Column 2 -Placeholder '{{workMonth4}}' -Replace
  Append-ToCell -Table $tableC -Row 5 -Column 3 -Placeholder '{{workContent4}}' -Replace
  Append-ToCell -Table $tableC -Row 6 -Column 1 -Placeholder '{{workYear5}}' -Replace
  Append-ToCell -Table $tableC -Row 6 -Column 2 -Placeholder '{{workMonth5}}' -Replace
  Append-ToCell -Table $tableC -Row 6 -Column 3 -Placeholder '{{workContent5}}' -Replace
  Append-ToCell -Table $tableC -Row 7 -Column 1 -Placeholder '{{workYear6}}' -Replace
  Append-ToCell -Table $tableC -Row 7 -Column 2 -Placeholder '{{workMonth6}}' -Replace
  Append-ToCell -Table $tableC -Row 7 -Column 3 -Placeholder '{{workContent6}}' -Replace
  Append-ToCell -Table $tableC -Row 9 -Column 1 -Placeholder '{{qualificationYear1}}' -Replace
  Append-ToCell -Table $tableC -Row 9 -Column 2 -Placeholder '{{qualificationMonth1}}' -Replace
  Append-ToCell -Table $tableC -Row 9 -Column 3 -Placeholder '{{qualificationContent1}}' -Replace
  Append-ToCell -Table $tableC -Row 10 -Column 1 -Placeholder '{{qualificationYear2}}' -Replace
  Append-ToCell -Table $tableC -Row 10 -Column 2 -Placeholder '{{qualificationMonth2}}' -Replace
  Append-ToCell -Table $tableC -Row 10 -Column 3 -Placeholder '{{qualificationContent2}}' -Replace
  Append-ToCell -Table $tableC -Row 11 -Column 1 -Placeholder '{{qualificationYear3}}' -Replace
  Append-ToCell -Table $tableC -Row 11 -Column 2 -Placeholder '{{qualificationMonth3}}' -Replace
  Append-ToCell -Table $tableC -Row 11 -Column 3 -Placeholder '{{qualificationContent3}}' -Replace
  Append-ToCell -Table $tableC -Row 12 -Column 1 -Placeholder '{{qualificationYear4}}' -Replace
  Append-ToCell -Table $tableC -Row 12 -Column 2 -Placeholder '{{qualificationMonth4}}' -Replace
  Append-ToCell -Table $tableC -Row 12 -Column 3 -Placeholder '{{qualificationContent4}}' -Replace
  Append-ToCell -Table $tableC -Row 13 -Column 1 -Placeholder '{{qualificationYear5}}' -Replace
  Append-ToCell -Table $tableC -Row 13 -Column 2 -Placeholder '{{qualificationMonth5}}' -Replace
  Append-ToCell -Table $tableC -Row 13 -Column 3 -Placeholder '{{qualificationContent5}}' -Replace
  Append-ToCell -Table $tableC -Row 14 -Column 1 -Placeholder '{{qualificationYear6}}' -Replace
  Append-ToCell -Table $tableC -Row 14 -Column 2 -Placeholder '{{qualificationMonth6}}' -Replace
  Append-ToCell -Table $tableC -Row 14 -Column 3 -Placeholder '{{qualificationContent6}}' -Replace
  Append-ToCell -Table $tableC -Row 15 -Column 1 -Placeholder '{{qualificationYear7}}' -Replace
  Append-ToCell -Table $tableC -Row 15 -Column 2 -Placeholder '{{qualificationMonth7}}' -Replace
  Append-ToCell -Table $tableC -Row 15 -Column 3 -Placeholder '{{qualificationContent7}}' -Replace

  $tableD = $form3.Tables.Item(4)
  Append-ToCell -Table $tableD -Row 1 -Column 1 -Placeholder '{specialNotes}'
  Append-ToCell -Table $tableD -Row 1 -Column 2 -Placeholder '{dependentsCount}'
  Append-ToCell -Table $tableD -Row 4 -Column 2 -Placeholder '{hasSpouse}' -Replace
  Append-ToCell -Table $tableD -Row 4 -Column 3 -Placeholder '{supportsSpouse}' -Replace
  $form3.Save()
  $form3.Close()
}
finally {
  $word.Quit()
}
