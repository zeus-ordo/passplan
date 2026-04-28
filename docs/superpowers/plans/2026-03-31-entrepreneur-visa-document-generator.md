# Entrepreneur Visa Document Generator Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a multilingual web app that collects entrepreneur visa application data once, uses AI to draft complete application content, lets users review and edit it, and exports the three required documents as official-layout DOCX and matching PDF files.

**Architecture:** Use a Next.js + TypeScript app with a single canonical case schema, server-side AI orchestration for extraction and drafting, and a DOCX-first document rendering pipeline. UI language and document-content language stay separate. Official form text stays template-owned; only user-variable content is editable or AI-generated.

**Tech Stack:** Next.js (App Router), TypeScript, React, Tailwind CSS, next-intl, Zod, React Hook Form, Zustand, Vitest, Testing Library, Playwright, docxtemplater, pizzip, LibreOffice headless (or equivalent DOCX→PDF conversion command), OpenAI-compatible SDK.

---

## File Structure

Create the app as a greenfield project with these focused responsibilities:

- `package.json` — scripts and dependencies
- `tsconfig.json` — TypeScript config
- `next.config.ts` — Next.js config
- `tailwind.config.ts` — Tailwind config
- `postcss.config.js` — PostCSS config
- `vitest.config.ts` — unit test config
- `playwright.config.ts` — e2e test config
- `src/app/layout.tsx` — root app layout
- `src/app/[locale]/layout.tsx` — locale layout
- `src/app/[locale]/page.tsx` — landing page
- `src/app/[locale]/cases/new/page.tsx` — new case entry page
- `src/app/[locale]/cases/[caseId]/edit/page.tsx` — section editor page
- `src/app/[locale]/cases/[caseId]/preview/page.tsx` — preview page
- `src/app/api/cases/route.ts` — create/list cases API
- `src/app/api/cases/[caseId]/route.ts` — fetch/update case API
- `src/app/api/cases/[caseId]/ai/intake/route.ts` — AI intake extraction API
- `src/app/api/cases/[caseId]/ai/section/route.ts` — AI regenerate section API
- `src/app/api/cases/[caseId]/export/docx/route.ts` — DOCX export API
- `src/app/api/cases/[caseId]/export/pdf/route.ts` — PDF export API
- `src/components/cases/new-case-mode-picker.tsx` — choose chat/manual mode
- `src/components/chat/intake-chat-panel.tsx` — AI chat intake UI
- `src/components/forms/case-editor.tsx` — section-based editor shell
- `src/components/forms/section-card.tsx` — reusable section editor container
- `src/components/forms/repeatable-table-field.tsx` — dynamic table rows
- `src/components/preview/document-preview-tabs.tsx` — preview tabs
- `src/components/export/export-panel.tsx` — export actions
- `src/components/i18n/language-switcher.tsx` — UI locale switcher
- `src/lib/i18n/config.ts` — locale config
- `src/lib/i18n/messages/en.ts` — English UI copy
- `src/lib/i18n/messages/ja.ts` — Japanese UI copy
- `src/lib/i18n/messages/zh-TW.ts` — Traditional Chinese UI copy
- `src/lib/schema/case-schema.ts` — canonical case schema
- `src/lib/schema/form1-schema.ts` — Form 1 mapping validation
- `src/lib/schema/form12-schema.ts` — Form 1-2 mapping validation
- `src/lib/schema/form3-schema.ts` — Form 3 mapping validation
- `src/lib/storage/case-repository.ts` — persistence abstraction
- `src/lib/storage/file-case-repository.ts` — V1 file-based storage implementation
- `src/lib/ai/prompts/intake-extraction.ts` — intake extraction prompt builder
- `src/lib/ai/prompts/section-drafting.ts` — section drafting prompt builder
- `src/lib/ai/client.ts` — model client wrapper
- `src/lib/ai/intake-service.ts` — intake parse + merge service
- `src/lib/ai/section-service.ts` — section regeneration service
- `src/lib/documents/templates.ts` — template registry
- `src/lib/documents/form1-mapper.ts` — canonical model → Form 1 template data
- `src/lib/documents/form12-mapper.ts` — canonical model → Form 1-2 template data
- `src/lib/documents/form3-mapper.ts` — canonical model → Form 3 template data
- `src/lib/documents/docx-renderer.ts` — DOCX rendering service
- `src/lib/documents/pdf-converter.ts` — DOCX→PDF conversion wrapper
- `src/lib/documents/export-service.ts` — multi-doc export orchestration
- `src/lib/validation/case-validation.ts` — required-field and cross-doc checks
- `src/lib/validation/financial-validation.ts` — totals and formulas
- `src/lib/validation/layout-validation.ts` — overflow and row-limit checks
- `src/types/case.ts` — canonical app types
- `templates/form1.docx` — official Form 1 template
- `templates/form1-2.docx` — official Form 1-2 template
- `templates/form3.docx` — official Form 3 template
- `data/cases/.gitkeep` — local storage directory
- `tests/unit/schema/case-schema.test.ts` — schema tests
- `tests/unit/ai/intake-service.test.ts` — AI merge tests
- `tests/unit/documents/form1-mapper.test.ts` — Form 1 mapping tests
- `tests/unit/documents/form12-mapper.test.ts` — Form 1-2 mapping tests
- `tests/unit/documents/form3-mapper.test.ts` — Form 3 mapping tests
- `tests/unit/validation/case-validation.test.ts` — validation tests
- `tests/unit/validation/layout-validation.test.ts` — row-limit tests
- `tests/integration/export-service.test.ts` — export orchestration tests
- `tests/e2e/create-case-and-export.spec.ts` — end-to-end happy path

## Implementation Decisions Locked In

- Use **file-based persistence** in V1 under `data/cases/` to avoid premature database complexity.
- Use **DOCX templates as the source of truth** for output.
- Convert generated DOCX to PDF using a command-line converter behind a server wrapper.
- Treat **official fixed legal text as template content**, never AI output.
- Enforce **strict row limits** in V1. Do not support continuation sheets.
- Support **optional photo upload only as a deferred field** in the schema, but do not block V1 if photo insertion into DOCX is unfinished. Keep photo placement behind a dedicated later task if needed.

## Atomic Commit Strategy

Use one commit per completed task below. Suggested commit sequence:

1. `chore: scaffold app foundation`
2. `feat: add canonical case schema and storage`
3. `feat: build section-based multilingual editor`
4. `feat: add ai intake and section drafting flows`
5. `feat: implement document mappers and docx export`
6. `feat: add pdf export pipeline and export ui`
7. `feat: add validation and overflow checks`
8. `test: add integration and e2e coverage`

## Chunk 1: Foundation and Canonical Data

### Task 1: Scaffold the application foundation

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/[locale]/layout.tsx`
- Create: `src/app/[locale]/page.tsx`
- Create: `src/lib/i18n/config.ts`
- Create: `src/lib/i18n/messages/en.ts`
- Create: `src/lib/i18n/messages/ja.ts`
- Create: `src/lib/i18n/messages/zh-TW.ts`

- [ ] **Step 1: Initialize the Next.js app dependencies**

Define `package.json` with dependencies for Next.js, React, TypeScript, Tailwind, next-intl, zod, react-hook-form, zustand, docxtemplater, pizzip, vitest, testing-library, and playwright.

- [ ] **Step 2: Add tooling configuration files**

Create TypeScript, Next.js, Tailwind, PostCSS, Vitest, and Playwright configs with strict settings enabled.

- [ ] **Step 3: Create locale-aware app shell**

Add root layout, locale layout, and landing page with placeholder sections for create-case flow.

- [ ] **Step 4: Add UI translation catalogs**

Create English, Japanese, and Traditional Chinese message files with shared keys for nav, buttons, case creation, editing, preview, and export.

- [ ] **Step 5: Run static verification**

Run: `npm run typecheck`
Expected: exits 0 once scripts are wired

- [ ] **Step 6: Commit**

Run:
```bash
git add package.json tsconfig.json next.config.ts tailwind.config.ts postcss.config.js vitest.config.ts playwright.config.ts src/app src/lib/i18n
git commit -m "chore: scaffold app foundation"
```

### Task 2: Define the canonical case schema and repository

**Files:**
- Create: `src/lib/schema/case-schema.ts`
- Create: `src/types/case.ts`
- Create: `src/lib/storage/case-repository.ts`
- Create: `src/lib/storage/file-case-repository.ts`
- Create: `data/cases/.gitkeep`
- Test: `tests/unit/schema/case-schema.test.ts`

- [ ] **Step 1: Write failing schema tests**

Cover:
- required top-level domains exist
- arrays default correctly
- fixed document-language choices are restricted to `zh-TW | en | ja`
- optional photo field does not break parsing

- [ ] **Step 2: Run the unit test and verify failure**

Run: `npm run test -- tests/unit/schema/case-schema.test.ts`
Expected: FAIL because schema files do not exist yet

- [ ] **Step 3: Implement canonical schema and types**

Create a Zod schema with domains for applicant profile, contact info, resume, business profile, schedules, profit plan, capital plan, language settings, and generation metadata.

- [ ] **Step 4: Implement repository abstraction and file storage**

Add create, read, update, and list methods backed by JSON files under `data/cases/`.

- [ ] **Step 5: Re-run schema tests**

Run: `npm run test -- tests/unit/schema/case-schema.test.ts`
Expected: PASS

- [ ] **Step 6: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 7: Commit**

Run:
```bash
git add src/lib/schema/case-schema.ts src/types/case.ts src/lib/storage tests/unit/schema/case-schema.test.ts data/cases/.gitkeep
git commit -m "feat: add canonical case schema and storage"
```

## Chunk 2: Editing UX and Data Entry

### Task 3: Build the new-case flow and section-based editor shell

**Files:**
- Create: `src/app/[locale]/cases/new/page.tsx`
- Create: `src/app/[locale]/cases/[caseId]/edit/page.tsx`
- Create: `src/components/cases/new-case-mode-picker.tsx`
- Create: `src/components/chat/intake-chat-panel.tsx`
- Create: `src/components/forms/case-editor.tsx`
- Create: `src/components/forms/section-card.tsx`
- Create: `src/components/forms/repeatable-table-field.tsx`
- Create: `src/components/i18n/language-switcher.tsx`
- Create: `src/app/api/cases/route.ts`
- Create: `src/app/api/cases/[caseId]/route.ts`
- Test: `tests/e2e/create-case-and-export.spec.ts`

- [ ] **Step 1: Write the failing e2e shell test**

Cover:
- create a case
- choose chat or manual mode
- land on section editor
- save a basic applicant section

- [ ] **Step 2: Run the e2e test to verify failure**

Run: `npm run test:e2e -- tests/e2e/create-case-and-export.spec.ts`
Expected: FAIL because routes and components do not exist yet

- [ ] **Step 3: Implement case create/read/update APIs**

Wire APIs to the file repository.

- [ ] **Step 4: Implement new-case mode picker**

Support:
- UI locale switch
- choose AI chat start or manual start
- choose target document content language

- [ ] **Step 5: Implement AI intake chat panel shell**

Build the chat intake UI component that collects free-form business descriptions and sends them to the intake API.

- [ ] **Step 6: Implement section editor shell**

Build section cards for:
- applicant info
- resume
- business concept
- Fukuoka motivation
- business operations
- timeline
- financial plan
- export review

- [ ] **Step 7: Implement reusable repeatable row inputs**

Use React Hook Form field arrays for resume, shareholders, board members, and schedule rows.

- [ ] **Step 8: Re-run e2e shell test**

Run: `npm run test:e2e -- tests/e2e/create-case-and-export.spec.ts`
Expected: PASS for shell-level interactions

- [ ] **Step 9: Commit**

Run:
```bash
git add src/app/[locale]/cases src/components/cases src/components/chat src/components/forms src/components/i18n src/app/api/cases tests/e2e/create-case-and-export.spec.ts
git commit -m "feat: build section-based multilingual editor"
```

### Task 4: Add document-specific schema projections and editor defaults

**Files:**
- Create: `src/lib/schema/form1-schema.ts`
- Create: `src/lib/schema/form12-schema.ts`
- Create: `src/lib/schema/form3-schema.ts`
- Create: `src/lib/validation/case-validation.ts`
- Test: `tests/unit/validation/case-validation.test.ts`

- [ ] **Step 1: Write failing validation tests**

Cover:
- missing required Form 1 identity fields
- missing required Form 1-2 narrative fields
- missing required Form 3 resume fields
- cross-document name mismatch detection

- [ ] **Step 2: Run the validation test to verify failure**

Run: `npm run test -- tests/unit/validation/case-validation.test.ts`
Expected: FAIL because validation modules do not exist yet

- [ ] **Step 3: Implement document projection schemas**

Each projection should validate only the data needed by its target document while consuming canonical case data.

- [ ] **Step 4: Implement case validation service**

Return structured warnings/errors grouped by section and document.

- [ ] **Step 5: Re-run validation tests**

Run: `npm run test -- tests/unit/validation/case-validation.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

Run:
```bash
git add src/lib/schema/form1-schema.ts src/lib/schema/form12-schema.ts src/lib/schema/form3-schema.ts src/lib/validation/case-validation.ts tests/unit/validation/case-validation.test.ts
git commit -m "feat: add document projection validation"
```

## Chunk 3: AI Intake and Drafting

### Task 5: Implement AI intake extraction and canonical merge

**Files:**
- Create: `src/app/api/cases/[caseId]/ai/intake/route.ts`
- Create: `src/lib/ai/client.ts`
- Create: `src/lib/ai/prompts/intake-extraction.ts`
- Create: `src/lib/ai/intake-service.ts`
- Test: `tests/unit/ai/intake-service.test.ts`

- [ ] **Step 1: Write failing intake-service tests**

Cover:
- extracts applicant/business facts from free-form chat transcript
- preserves existing confirmed fields when merging
- marks uncertain values as unresolved instead of confirmed
- never writes fixed official template text into the case model

- [ ] **Step 2: Run the test to verify failure**

Run: `npm run test -- tests/unit/ai/intake-service.test.ts`
Expected: FAIL because AI service files do not exist yet

- [ ] **Step 3: Implement AI client wrapper**

Create a provider-neutral wrapper that accepts prompts and returns parsed JSON.

- [ ] **Step 4: Implement intake prompt builder**

Require structured extraction output with explicit `confirmed`, `assumed`, and `missing` buckets.

- [ ] **Step 5: Implement intake merge service**

Merge extracted values into canonical data without overwriting user-confirmed facts unless explicitly allowed.

- [ ] **Step 6: Re-run intake-service tests**

Run: `npm run test -- tests/unit/ai/intake-service.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

Run:
```bash
git add src/app/api/cases/[caseId]/ai/intake src/lib/ai/client.ts src/lib/ai/prompts/intake-extraction.ts src/lib/ai/intake-service.ts tests/unit/ai/intake-service.test.ts
git commit -m "feat: add ai intake extraction flow"
```

### Task 6: Implement AI section drafting and regeneration

**Files:**
- Create: `src/app/api/cases/[caseId]/ai/section/route.ts`
- Create: `src/lib/ai/prompts/section-drafting.ts`
- Create: `src/lib/ai/section-service.ts`
- Modify: `src/components/forms/section-card.tsx`
- Modify: `src/components/forms/case-editor.tsx`
- Test: `tests/unit/ai/section-service.test.ts`

- [ ] **Step 1: Write failing section-drafting tests**

Cover:
- drafts Fukuoka motivation in target language
- drafts business outline from structured facts
- returns placeholders/questions instead of invented hard facts
- supports regenerate for a single section only

- [ ] **Step 2: Run the test to verify failure**

Run: `npm run test -- tests/unit/ai/section-service.test.ts`
Expected: FAIL because section service files do not exist yet

- [ ] **Step 3: Implement section prompt builder**

Include:
- section target
- target output language
- fixed-text exclusion rule
- unresolved data list

- [ ] **Step 4: Implement section drafting service and API route**

Return draft text, unresolved questions, and assumption metadata.

- [ ] **Step 5: Add regenerate action to UI**

Buttons must support re-drafting only the current section.

- [ ] **Step 6: Re-run section-service tests**

Run: `npm run test -- tests/unit/ai/section-service.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

Run:
```bash
git add src/app/api/cases/[caseId]/ai/section src/lib/ai/prompts/section-drafting.ts src/lib/ai/section-service.ts src/components/forms/section-card.tsx src/components/forms/case-editor.tsx tests/unit/ai/section-service.test.ts
git commit -m "feat: add ai section drafting"
```

## Chunk 4: Document Rendering and Export

### Task 7: Add document template registry and mappers

**Files:**
- Create: `src/lib/documents/templates.ts`
- Create: `src/lib/documents/form1-mapper.ts`
- Create: `src/lib/documents/form12-mapper.ts`
- Create: `src/lib/documents/form3-mapper.ts`
- Create: `templates/form1.docx`
- Create: `templates/form1-2.docx`
- Create: `templates/form3.docx`
- Test: `tests/unit/documents/form1-mapper.test.ts`
- Test: `tests/unit/documents/form12-mapper.test.ts`
- Test: `tests/unit/documents/form3-mapper.test.ts`

- [ ] **Step 1: Write failing mapper tests**

Cover:
- Form 1 receives only variable applicant fields
- Form 1-2 maps narrative fields, table rows, and financial values correctly
- Form 3 maps resume rows and spouse/dependent flags correctly
- fixed official text is absent from mapper output

- [ ] **Step 2: Run mapper tests to verify failure**

Run: `npm run test -- tests/unit/documents/form1-mapper.test.ts tests/unit/documents/form12-mapper.test.ts tests/unit/documents/form3-mapper.test.ts`
Expected: FAIL because mapper files do not exist yet

- [ ] **Step 3: Create template registry**

Register template paths, supported placeholders, and row-limit metadata.

- [ ] **Step 4: Implement document mappers**

Each mapper converts canonical case data into a flat/templated payload for its specific DOCX template.

- [ ] **Step 5: Add official templates to `templates/`**

Store the edited DOCX templates with placeholder markers and repeatable row markers.

- [ ] **Step 6: Re-run mapper tests**

Run: `npm run test -- tests/unit/documents/form1-mapper.test.ts tests/unit/documents/form12-mapper.test.ts tests/unit/documents/form3-mapper.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

Run:
```bash
git add src/lib/documents/templates.ts src/lib/documents/form1-mapper.ts src/lib/documents/form12-mapper.ts src/lib/documents/form3-mapper.ts templates tests/unit/documents
git commit -m "feat: add document mappers and templates"
```

### Task 8: Implement DOCX rendering service

**Files:**
- Create: `src/lib/documents/docx-renderer.ts`
- Create: `src/app/api/cases/[caseId]/export/docx/route.ts`
- Test: `tests/integration/export-service.test.ts`

- [ ] **Step 1: Write failing DOCX export integration test**

Cover:
- generates all three DOCX files for a valid case
- respects selected output language set
- returns a package when requesting all documents

- [ ] **Step 2: Run integration test to verify failure**

Run: `npm run test -- tests/integration/export-service.test.ts`
Expected: FAIL because render/export services do not exist yet

- [ ] **Step 3: Implement DOCX renderer**

Use docxtemplater + pizzip to fill placeholders and repeatable rows.

- [ ] **Step 4: Implement DOCX export API**

Support:
- single document
- all documents
- one language or multiple languages in a package

- [ ] **Step 5: Re-run integration test**

Run: `npm run test -- tests/integration/export-service.test.ts`
Expected: PASS for DOCX path

- [ ] **Step 6: Commit**

Run:
```bash
git add src/lib/documents/docx-renderer.ts src/app/api/cases/[caseId]/export/docx tests/integration/export-service.test.ts
git commit -m "feat: implement docx export pipeline"
```

### Task 9: Implement PDF conversion and export UI

**Files:**
- Create: `src/lib/documents/pdf-converter.ts`
- Create: `src/lib/documents/export-service.ts`
- Create: `src/app/api/cases/[caseId]/export/pdf/route.ts`
- Create: `src/components/export/export-panel.tsx`
- Create: `src/app/[locale]/cases/[caseId]/preview/page.tsx`
- Create: `src/components/preview/document-preview-tabs.tsx`
- Test: `tests/unit/documents/pdf-converter.test.ts`

- [ ] **Step 1: Write failing PDF converter tests**

Cover:
- wraps external conversion command safely
- surfaces converter-not-installed errors clearly
- produces PDF path(s) from generated DOCX path(s)

- [ ] **Step 2: Run the PDF converter test to verify failure**

Run: `npm run test -- tests/unit/documents/pdf-converter.test.ts`
Expected: FAIL because converter files do not exist yet

- [ ] **Step 3: Implement PDF converter wrapper**

Use a server-side command wrapper around LibreOffice headless or equivalent.

- [ ] **Step 4: Implement export service and API route**

The export service should orchestrate DOCX generation first, then PDF conversion from those generated files.

- [ ] **Step 5: Implement preview and export panel UI**

Support:
- preview tabs per document
- choose language versions
- export DOCX
- export PDF
- export package

- [ ] **Step 6: Re-run PDF converter tests**

Run: `npm run test -- tests/unit/documents/pdf-converter.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

Run:
```bash
git add src/lib/documents/pdf-converter.ts src/lib/documents/export-service.ts src/app/api/cases/[caseId]/export/pdf src/components/export/export-panel.tsx src/app/[locale]/cases/[caseId]/preview/page.tsx src/components/preview/document-preview-tabs.tsx tests/unit/documents/pdf-converter.test.ts
git commit -m "feat: add pdf export pipeline and export ui"
```

## Chunk 5: Validation, Limits, and Final Verification

### Task 10: Implement financial, layout, and row-limit validation

**Files:**
- Create: `src/lib/validation/financial-validation.ts`
- Create: `src/lib/validation/layout-validation.ts`
- Modify: `src/lib/validation/case-validation.ts`
- Modify: `src/components/forms/case-editor.tsx`
- Modify: `src/components/export/export-panel.tsx`
- Test: `tests/unit/validation/layout-validation.test.ts`

- [ ] **Step 1: Write failing layout-validation tests**

Cover:
- shareholder overflow blocks export
- board-member overflow blocks export
- resume history overflow blocks export
- financial totals reconcile or return clear errors

- [ ] **Step 2: Run the validation tests to verify failure**

Run: `npm run test -- tests/unit/validation/layout-validation.test.ts`
Expected: FAIL because layout validation does not exist yet

- [ ] **Step 3: Implement financial validation**

Validate gross profit, operating profit, and related totals when values are derived or confirmed.

- [ ] **Step 4: Implement layout validation**

Use template registry row limits and text-length heuristics to block invalid export states.

- [ ] **Step 5: Surface validation results in editor and export UI**

Make invalid sections navigable from export review.

- [ ] **Step 6: Re-run validation tests**

Run: `npm run test -- tests/unit/validation/layout-validation.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

Run:
```bash
git add src/lib/validation/financial-validation.ts src/lib/validation/layout-validation.ts src/lib/validation/case-validation.ts src/components/forms/case-editor.tsx src/components/export/export-panel.tsx tests/unit/validation/layout-validation.test.ts
git commit -m "feat: add export validation and row-limit checks"
```

### Task 11: Run end-to-end verification and tighten gaps

**Files:**
- Modify: `tests/e2e/create-case-and-export.spec.ts`
- Modify: `tests/integration/export-service.test.ts`
- Modify: any touched files required to fix discovered issues

- [ ] **Step 1: Expand the end-to-end test**

Cover the real happy path:
- create a case
- choose AI or manual path
- save applicant data
- generate a draft section
- fix validation issues
- export DOCX
- export PDF

- [ ] **Step 2: Run unit tests**

Run: `npm run test`
Expected: PASS

- [ ] **Step 3: Run e2e tests**

Run: `npm run test:e2e`
Expected: PASS

- [ ] **Step 4: Run typecheck**

Run: `npm run typecheck`
Expected: PASS

- [ ] **Step 5: Run build**

Run: `npm run build`
Expected: PASS

- [ ] **Step 6: Fix any failures caused by this implementation**

Only address issues introduced by this work. Do not expand scope.

- [ ] **Step 7: Commit**

Run:
```bash
git add tests/e2e/create-case-and-export.spec.ts tests/integration/export-service.test.ts .
git commit -m "test: add integration and e2e coverage"
```

## Review Checklist for the Implementer

Before marking the work complete, verify all of the following:

- [ ] AI never rewrites fixed official legal text
- [ ] Canonical case data is the only source of truth
- [ ] UI locale and document-content language are independent settings
- [ ] DOCX export works for each required document
- [ ] PDF export is derived from generated DOCX, not a separate HTML template
- [ ] Row overflow blocks export in V1
- [ ] Unresolved AI assumptions are visible to the user
- [ ] Validation errors link users back to the right section
- [ ] Unit, integration, typecheck, e2e, and build all pass

Plan complete and saved to `docs/superpowers/plans/2026-03-31-entrepreneur-visa-document-generator.md`. Ready to execute?
