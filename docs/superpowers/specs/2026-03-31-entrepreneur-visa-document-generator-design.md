# Entrepreneur Visa Document Generator Design

## Goal

Build a multilingual web app that lets a user enter entrepreneur visa application information once, use AI to expand a simple business description into complete draft content, review and edit the results, and export the three required application documents in official-layout PDF and editable DOCX formats.

## Problem

The target application package contains three structured documents:

1. **New Business Implementation Plan Confirmation Application (Form 1)**
2. **New Business Implementation Plan (Form 1-2)**
3. **Resume (Form 3)**

These documents include a mix of:

- fixed legal text
- short personal-information fields
- repeatable structured tables
- long narrative business-plan sections
- timeline and financial tables

The user wants a product that reduces manual document preparation, supports Chinese, English, and Japanese in both the UI and generated content, and preserves the official document layouts while still exporting editable Word files.

## Product Direction

The recommended product approach is a **hybrid dual-entry workflow**:

- users may start from **AI chat** or **manual forms**
- both paths normalize into a **single structured case data model**
- AI generates full draft content from minimal user input
- users review and edit each section before export
- the system outputs both **official-layout DOCX** and **PDF**

This keeps the experience efficient without giving up control over sensitive visa application content.

## Users and Core Use Case

Primary user:

- a founder applying for a Fukuoka entrepreneur/startup visa package

Primary task:

- provide basic personal and business information
- let AI expand the business idea into usable application content
- review and correct each section
- export all required documents in submission-ready formats

## Source Documents and Required Data

### 1. Form 1: New Business Implementation Plan Confirmation Application

Fields identified from the source PDF:

- application date
- nationality / region
- address
- phone number
- email address
- applicant name

Notes:

- most of the body text is fixed consent / legal text
- the variable content is mostly applicant identification data and signature name/date

### 2. Form 1-2: New Business Implementation Plan

Sections and required data identified from the source PDF:

#### Applicant summary

- application date
- applicant name
- motive for founding the business, including motive for founding in Fukuoka City
- applicant role / position in the business
- qualifications, work experience, special skills, patents, etc.
- business partner name(s), if any

#### Business founding plan

- planned founding date
- industry category
  - knowledge creation
  - health / medical / welfare
  - environment / energy
  - logistics
  - trade
- products or services provided
- business office address in Fukuoka City
- capital investment / self-financing
- shareholders list
  - shareholder name
  - address
  - ownership ratio
- board members other than applicant
  - name
  - nationality
  - address
  - position
- employee counts and salaries for years 1-3
  - full-time employee count
  - full-time employee salary total
  - part-time employee count
  - part-time employee salary total

#### Business outline

- business summary
- sales / service delivery method
- suppliers / manufacturers / partners / cost ratio / cost breakdown
- required resources
- reason the business can generate profits

#### Scheduled entrepreneur activities

- current stage / at time of application
- months 1-12
  - date label
  - scheduled activity description
  - necessary funds
- total necessary expenses before establishment
- total necessary expenses after establishment and before business-manager visa application

#### Expected profits

- expected corporate founding date
- expected fiscal year end month
- years 1-3 financial values
  - sales
  - cost of goods sold
  - gross profit
  - SG&A total
  - rent / utilities / tel & internet
  - advertising expense
  - business consignment expenses
  - supplies expenses
  - travel & transportation expenses
  - director salary
  - employee salary
  - legal welfare expense
  - other expense
  - operating profit
  - profit after taxes

#### Capital planning

- expected corporate founding date
- cash balance at opening
- expected fiscal year end month
- years 1-3 capital use
  - real estate
  - facility / equipment
  - repayment of loan
  - other
- years 1-3 raising capital
  - profit
  - depreciation
  - new loan
  - transfer of personal capital
  - other
- remaining capital balance

### 3. Form 3: Resume

Fields identified from the source PDF:

- current date
- furigana / katakana reading of name
- name in Japanese characters
- date of birth
- age
- sex
- current address in Japanese
- current address furigana / reading
- current phone number
- contact address
- contact address furigana / reading
- contact phone number
- academic history entries
  - year
  - month
  - content
- work experience entries
  - year
  - month
  - content
- licenses / qualifications entries
  - year
  - month
  - content
- special notes
- number of dependents excluding spouse
- spouse yes / no
- obligation to support spouse yes / no
- optional applicant photo

## Product Scope

### Included in V1

- multilingual UI in Chinese, English, and Japanese
- multilingual content generation in Chinese, English, and Japanese
- single structured case model backing all three documents
- AI chat entry flow
- manual form entry flow
- AI-assisted drafting of long-form business-plan content
- section-by-section editing and review
- official-layout DOCX output
- PDF export derived from generated DOCX
- validation for missing fields and inconsistent numeric values

### Explicitly excluded from V1

- online filing / government submission
- multi-user collaboration
- e-signature workflow
- payment / billing system
- advanced document version branching
- custom templates beyond the official document set

## Product Flow

### Step 1: Create a case

The user starts a new application case and selects:

- UI language: zh / en / ja
- input mode:
  - AI chat guided start
  - manual structured form start

### Step 2: Gather and normalize data

Regardless of entry path, the system maps all information into a single canonical case structure.

This structure must be the only source of truth for:

- user-visible forms
- AI prompt inputs
- preview rendering
- DOCX generation
- PDF generation

### Step 3: Generate drafts

The AI expands the user’s brief description into:

- business summary sections
- Fukuoka motivation
- sales / service explanations
- operational resource descriptions
- profitability rationale
- timeline draft for months 1-12
- initial financial assumptions where sufficient inputs exist

The system must clearly label generated text as editable draft content.

### Step 4: Review and edit

Users review each section with a side-by-side editing model:

- structured input values
- AI-generated narrative output
- regenerate section action
- manual edit action
- missing-information prompts

### Step 5: Validate before export

Before export, the system checks:

- required fields present
- dates consistent across documents
- totals and subtotals match
- ownership ratios total correctly
- employee counts and salary values are valid
- financial calculations are internally consistent where derived
- content length likely fits template constraints

### Step 6: Export

Export options:

- single document export
- all-documents ZIP/package export
- DOCX output
- PDF output

Export should also let the user choose whether to generate:

- one language version
- multiple language versions in one export package

## Information Architecture

Recommended top-level app structure:

1. **Dashboard / Cases**
2. **New Case**
3. **AI Chat Intake**
4. **Structured Forms**
5. **Document Review**
6. **Preview**
7. **Export**

The AI chat flow is an intake method, not a separate product surface.

## Canonical Data Model

The data model should be organized by domain rather than by document only, because many fields are shared across multiple outputs.

Recommended domains:

- `applicantProfile`
- `contactInfo`
- `addressInfo`
- `resume`
  - academicHistory[]
  - workHistory[]
  - qualifications[]
- `businessProfile`
- `businessPartners[]`
- `shareholders[]`
- `boardMembers[]`
- `employeePlan`
- `businessOutline`
- `activitySchedule[]`
- `profitPlan`
- `capitalPlan`
- `documentLanguage`
- `generationMetadata`

Important rule:

- document-specific renderers should consume the canonical data model
- they should not maintain a second independent storage format

## AI Generation Strategy

The AI mode selected during brainstorming is **hybrid**:

- generate a full draft from simple user input
- require user review and editing before export

### AI responsibilities

- convert short business descriptions into structured assumptions
- draft narrative content for long-form sections
- suggest timeline milestones
- suggest business-plan language in the selected output language
- identify missing required information

### AI non-responsibilities

- final legal decision-making
- silent fabrication of critical personal facts
- automatic final export without user review

### Safe generation rules

- generated content must be clearly marked as draft until reviewed
- missing factual data must be surfaced as a question or placeholder, not invented silently
- financial values should either come from user input or be clearly marked as AI assumptions needing confirmation

## Multilingual Strategy

This product has two separate language concerns.

### 1. UI language

The interface must support:

- Traditional Chinese
- English
- Japanese

### 2. Document content language

The generated document content must support:

- Traditional Chinese
- English
- Japanese

### Recommendation

Treat official forms as **layout templates** and generated text as **language-dependent content**.

Practical implications:

- the official layouts already contain Japanese and English labels
- the core export path should prioritize the official template set
- Japanese output should be the primary submission-grade output
- Chinese and English outputs are useful for drafting, explanation, review, and internal collaboration

This should be reflected in product copy so users understand which output is most suitable for formal submission.

### Fixed-text rule

The legal / consent text that already exists in the official forms must be treated as template-owned fixed text, not AI-generated text.

Implications:

- AI may generate only user-provided variable content
- the product must not silently rewrite official consent language
- if alternative Chinese or English helper text is shown in the UI, it should be clearly presented as explanatory UI copy rather than a replacement for official form text

## Document Output Architecture

### Key decision

Use **DOCX templates as the primary rendering target**.

Reasons:

- the user explicitly wants editable Word files
- maintaining official layout fidelity is easier with templates than with generic HTML-to-PDF rendering
- PDF can be produced from the generated DOCX so both outputs remain consistent

### Rendering pipeline

1. canonical case data
2. document-specific mapping layer
3. DOCX template rendering
4. generated editable DOCX
5. PDF conversion from generated DOCX

### Template requirements

Each official document needs:

- a dedicated master template
- placeholder mappings for scalar fields
- repeatable-row support for tables
- long-text insertion rules
- overflow detection / warning handling

### Important output constraints

- long narrative text can overflow official boxes
- timeline rows and financial rows must maintain exact alignment
- repeated entries must fit official row counts or trigger continuation strategy

### Recommendation for V1

In V1, constrain output to fit the official forms exactly.

If content exceeds layout limits, do not silently compress it in low-quality ways. Instead:

- warn the user
- show which section is too long
- offer shortening / regenerate actions

### Repeated-row overflow rule

Some sections can exceed the built-in official row counts, especially:

- resume history rows
- qualification rows
- shareholder rows
- board-member rows

V1 should define explicit handling instead of leaving this ambiguous.

Recommended V1 rule:

- support only the row count available in the official template
- detect overflow before export
- block final export until the user shortens, merges, or restructures entries to fit

This is intentionally strict for V1 because continuation-sheet support is a separate product decision and should not be improvised during implementation.

## Editing Experience

The review UI should be organized by document section, not by one giant form.

Recommended section model:

- Applicant info
- Resume
- Business concept
- Fukuoka motivation
- Business operations
- Timeline
- Financial plan
- Export review

Each section should support:

- structured field editing
- AI regenerate section
- manual free-text editing
- preview snippet of final document placement

## Validation Rules

The system should validate three categories of issues.

### Required-field validation

- required personal identity fields
- required address/contact data
- required business plan sections
- required resume sections

### Cross-document consistency validation

- name consistency across forms
- date consistency
- address consistency
- role / position consistency

### Numeric / structural validation

- ownership ratios sum correctly
- monthly activity rows complete
- year-1 to year-3 financial fields present where required
- formulas like gross profit and operating profit reconcile where derived values are used

## Risks and Design Responses

### Risk: AI invents unsupported facts

Response:

- mark drafts as AI-generated
- require review before export
- present unanswered questions explicitly

### Risk: official layout breaks with long content

Response:

- length-aware editing
- overflow warnings
- regenerate-shorter option

### Risk: PDF and DOCX diverge

Response:

- make DOCX the primary render target
- derive PDF from generated DOCX

### Risk: multilingual wording is natural in one language but weak in Japanese

Response:

- position Japanese output as primary submission output
- let users draft in zh/en and regenerate in Japanese before final export

## Recommended V1 Boundaries

V1 should optimize for:

- correctness of captured data
- quality of AI-generated business-plan drafts
- fidelity of official template output
- ease of human correction before export

V1 should not attempt to be a full immigration workflow platform.

## Success Criteria

The product is successful when a user can:

1. describe a business idea in plain language
2. get a usable first draft of all three documents
3. review and correct the generated content section by section
4. export official-layout editable DOCX files
5. export matching PDF files from the same underlying document data
6. switch the interface and generated content among Chinese, English, and Japanese

## Open Questions for Implementation Planning

These questions should be resolved in the implementation plan rather than in the product design itself:

- which web framework and deployment target to use
- which AI provider / model to use for drafting and extraction
- which DOCX templating / PDF conversion libraries fit the environment best
- whether to store cases locally, in a database, or both
- whether image/photo upload is included in V1
- how to handle row overflow for long resume histories or shareholder lists

## Final Recommendation

Build the first version around a **single normalized case model**, **AI-assisted hybrid drafting**, and **DOCX-first official template generation**.

That architecture best fits the combination of:

- multilingual UI
- multilingual content generation
- official form fidelity
- editable Word output
- predictable PDF export
- controlled AI assistance for sensitive visa documents
