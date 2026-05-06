# Partial-Data AI Drafting Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let users generate and preview business-plan content before applicant basics are complete, expand AI drafting to all narrative business fields, and add AI-generated finance assumptions while keeping export safeguards.

**Architecture:** Extend the existing section-drafting model into a richer draft-application layer, then add a bundle orchestration path that can generate multiple narrative fields plus finance assumptions in one action. Keep preview permissive, keep export guarded, and preserve traceability through `generationMetadata.unresolvedQuestions` and `generationMetadata.assumedFields`.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Vitest, existing OpenAI-compatible client, existing file-backed case repository.

---

## File Map

### Existing files to modify

- `src/lib/ai/section-service.ts`
  - Expand the draftable-field model beyond the current 4 sections.
  - Add apply helpers for new narrative fields and finance assumption application.
- `src/lib/ai/section-service-runtime.ts`
  - Keep single-section generation, but allow richer request payloads and/or delegated helper calls.
- `src/lib/ai/prompts/section-drafting.ts`
  - Broaden prompt support for more narrative fields and partial-data drafting instructions.
- `src/components/forms/case-editor.tsx`
  - Add bundle-generation actions and wire generated finance assumptions into existing local state.
- `src/components/forms/business-finance-sections.tsx`
  - Add action buttons and status surfaces for content generation and finance-assumption generation.
- `src/components/export/export-panel.tsx`
  - Clarify messaging so missing facts do not read like generation failures.
- `src/lib/validation/case-validation.ts`
  - Keep current export-oriented requirements, but ensure they are presented as completeness checks rather than generation gates.
- `tests/unit/ai/section-service.test.ts`
  - Extend coverage for broader narrative field application.
- `tests/unit/ai/intake-service.test.ts`
  - Add tests that partial drafts remain mergeable and preview-safe.

### New files to create

- `src/lib/ai/finance-assumption-service.ts`
  - Define finance-assumption draft request/result types and apply helpers.
- `src/lib/ai/finance-assumption-service-runtime.ts`
  - Generate finance assumptions via the existing AI client.
- `src/lib/ai/prompts/finance-assumption-drafting.ts`
  - Build prompts for first-pass financial assumptions from partial business context.
- `src/lib/ai/draft-bundle-service.ts`
  - Orchestrate “generate content draft” and “generate content + finance assumptions”.
- `src/app/api/cases/[caseId]/ai/draft-bundle/route.ts`
  - Expose a single endpoint for multi-field generation.
- `tests/unit/ai/finance-assumption-service.test.ts`
  - Validate finance assumption application behavior and metadata tracking.
- `tests/unit/ai/draft-bundle-service.test.ts`
  - Validate orchestration behavior and non-overwrite rules.

---

## Chunk 1: Expand narrative drafting primitives

### Task 1: Lock in the new narrative drafting surface

**Files:**
- Modify: `src/lib/ai/section-service.ts`
- Test: `tests/unit/ai/section-service.test.ts`

- [ ] **Step 1: Write the failing tests for newly supported narrative targets**

Add tests for applying drafts into:

- `businessProfile.role`
- `businessProfile.background`
- `businessOutline.suppliersAndCosts`
- `businessOutline.requiredResources`
- `businessOutline.profitabilityReason`

Also add a test proving partial applicant basics do not matter when applying these drafts.

- [ ] **Step 2: Run the targeted unit test file and verify the new tests fail**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/section-service.test.ts"
```

Expected: FAIL because the new draft targets are not yet supported.

- [ ] **Step 3: Expand the draft model and apply logic with the smallest possible diff**

In `src/lib/ai/section-service.ts`:

- Extend `DraftableSection` to include the new narrative fields.
- Extend `applySectionDraft()` to write each new field into the canonical case draft.
- Mirror generated values into the correct `localizedContent[targetLanguage]` slots where appropriate.
- Keep unresolved question and assumed-field merging logic unchanged in behavior.

- [ ] **Step 4: Re-run the targeted unit tests**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/section-service.test.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/ai/section-service.ts tests/unit/ai/section-service.test.ts
git commit -m "feat: expand narrative draft targets"
```

### Task 2: Broaden section-drafting prompts for partial-data authoring

**Files:**
- Modify: `src/lib/ai/prompts/section-drafting.ts`
- Test: `tests/unit/ai/section-service.test.ts`

- [ ] **Step 1: Write a failing prompt test for partial-data drafting guidance**

Add assertions that the prompt explicitly tells the model to:

- draft from partial business context
- avoid inventing identity/legal facts
- return placeholders or questions for unresolved facts

- [ ] **Step 2: Run the targeted unit tests and confirm failure**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/section-service.test.ts"
```

Expected: FAIL because the current prompt language is too narrow.

- [ ] **Step 3: Update the prompt builder minimally**

In `src/lib/ai/prompts/section-drafting.ts`:

- Add explicit guidance for partial-data drafting.
- Mention narrative drafting is preferred over guessing legal/identity facts.
- Preserve structured-facts and unresolved-data serialization.

- [ ] **Step 4: Re-run the unit tests**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/section-service.test.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/ai/prompts/section-drafting.ts tests/unit/ai/section-service.test.ts
git commit -m "feat: tune prompts for partial narrative drafting"
```

## Chunk 2: Add finance-assumption drafting

### Task 3: Create finance-assumption request/result types and apply logic

**Files:**
- Create: `src/lib/ai/finance-assumption-service.ts`
- Test: `tests/unit/ai/finance-assumption-service.test.ts`

- [ ] **Step 1: Write the failing test file**

Cover:

- applying a full set of finance assumptions into `profitPlan.assumptions`
- preserving existing confirmed values unless overwrite is explicitly intended
- tracking `generationMetadata.assumedFields`
- recording unresolved questions from partial data

- [ ] **Step 2: Run the new test file and verify failure**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/finance-assumption-service.test.ts"
```

Expected: FAIL because the file and implementation do not exist.

- [ ] **Step 3: Implement the minimal finance-assumption application module**

In `src/lib/ai/finance-assumption-service.ts`:

- define `FinanceAssumptionDraftRequest`
- define `FinanceAssumptionDraftResult`
- add an `applyFinanceAssumptionDraft()` helper that updates `profitPlan.assumptions`
- merge unresolved/assumed metadata without dropping existing entries

- [ ] **Step 4: Re-run the new test file**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/finance-assumption-service.test.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/ai/finance-assumption-service.ts tests/unit/ai/finance-assumption-service.test.ts
git commit -m "feat: add finance assumption draft model"
```

### Task 4: Add prompt/runtime generation for finance assumptions

**Files:**
- Create: `src/lib/ai/prompts/finance-assumption-drafting.ts`
- Create: `src/lib/ai/finance-assumption-service-runtime.ts`
- Modify: `src/lib/ai/client.ts` (only if a helper abstraction is needed; otherwise leave untouched)
- Test: `tests/unit/ai/finance-assumption-service.test.ts`

- [ ] **Step 1: Add failing tests for prompt/runtime behavior**

Cover:

- prompt includes business summary plus unresolved data
- prompt instructs the model to produce editable planning assumptions, not authoritative forecasts
- runtime delegates through `AiClient.generateObject()` and parses the result shape

- [ ] **Step 2: Run the targeted test file and confirm failure**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/finance-assumption-service.test.ts"
```

Expected: FAIL.

- [ ] **Step 3: Implement the prompt and runtime modules**

In the new files:

- build a finance-assumption prompt from partial business context
- request numeric/enum output only
- keep unresolved questions and assumed field paths in the result contract

- [ ] **Step 4: Re-run the finance assumption tests**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/finance-assumption-service.test.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/ai/prompts/finance-assumption-drafting.ts src/lib/ai/finance-assumption-service-runtime.ts tests/unit/ai/finance-assumption-service.test.ts
git commit -m "feat: generate finance assumption drafts"
```

## Chunk 3: Add bundle orchestration and API entrypoint

### Task 5: Build draft-bundle orchestration without UI wiring

**Files:**
- Create: `src/lib/ai/draft-bundle-service.ts`
- Modify: `src/lib/ai/section-service-runtime.ts`
- Test: `tests/unit/ai/draft-bundle-service.test.ts`

- [ ] **Step 1: Write failing orchestration tests**

Cover:

- narrative-only bundle generation
- narrative + finance bundle generation
- no overwrite of already-confirmed user data
- metadata accumulation across multiple generated fields

- [ ] **Step 2: Run the new test file and verify failure**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/draft-bundle-service.test.ts"
```

Expected: FAIL.

- [ ] **Step 3: Implement the orchestration module minimally**

In `src/lib/ai/draft-bundle-service.ts`:

- define bundle modes such as `narrativeOnly` and `narrativeWithFinance`
- gather current case facts for prompt inputs
- invoke section drafting for the expanded narrative fields
- optionally invoke finance-assumption drafting
- return the updated case draft plus per-field status if useful for UI

If needed in `src/lib/ai/section-service-runtime.ts`, add small helpers for reusable section execution rather than embedding orchestration there.

- [ ] **Step 4: Re-run the orchestration tests**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/draft-bundle-service.test.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/ai/draft-bundle-service.ts src/lib/ai/section-service-runtime.ts tests/unit/ai/draft-bundle-service.test.ts
git commit -m "feat: add draft bundle orchestration"
```

### Task 6: Expose bundle generation through the API

**Files:**
- Create: `src/app/api/cases/[caseId]/ai/draft-bundle/route.ts`
- Test: `tests/unit/ai/draft-bundle-service.test.ts`

- [ ] **Step 1: Add a failing API-level test or service contract test**

Cover:

- case not found handling
- `narrativeOnly` mode
- `narrativeWithFinance` mode
- persisted case update on success

- [ ] **Step 2: Run the target tests and confirm failure**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/draft-bundle-service.test.ts"
```

Expected: FAIL.

- [ ] **Step 3: Implement the route**

Use the existing route patterns from:

- `src/app/api/cases/[caseId]/ai/intake/route.ts`
- `src/app/api/cases/[caseId]/ai/section/route.ts`

The new route should:

- load the case
- invoke the draft bundle service
- persist the updated draft
- return the updated case plus any useful mode/result metadata

- [ ] **Step 4: Re-run the targeted tests**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/draft-bundle-service.test.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/api/cases/[caseId]/ai/draft-bundle/route.ts tests/unit/ai/draft-bundle-service.test.ts
git commit -m "feat: add bundle drafting api"
```

## Chunk 4: Wire the editor UI

### Task 7: Add editor actions for content drafting and finance-assumption drafting

**Files:**
- Modify: `src/components/forms/case-editor.tsx`
- Modify: `src/components/forms/business-finance-sections.tsx`
- Test: `tests/unit/ai/intake-service.test.ts` (for metadata semantics) and add UI tests only if the repo already has a pattern; otherwise keep logic tests focused in unit modules

- [ ] **Step 1: Add failing tests for any extracted helper logic**

If you extract request-building or result-application helpers from `case-editor.tsx`, add tests around:

- applying finance assumptions into local editable state
- showing unresolved/assumed status after bundle generation

If no existing UI test pattern exists for this component cluster, keep tests at the logic-layer and do not introduce a large new UI harness just for this change.

- [ ] **Step 2: Run the relevant tests and verify failure**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/*.test.ts"
```

Expected: FAIL on the newly added helper tests, if any.

- [ ] **Step 3: Implement the UI wiring minimally**

In `src/components/forms/case-editor.tsx`:

- add handlers for `Generate content draft` and `Generate content + finance assumptions`
- call the new bundle API route
- update `currentCase`, `financeAssumptions`, and `financialInputs` based on the returned draft
- surface status/error messaging for partial success and fallback behavior

In `src/components/forms/business-finance-sections.tsx`:

- add the new action buttons in the business/finance area
- show missing facts and AI assumption hints without blocking editing

- [ ] **Step 4: Re-run the relevant AI/unit tests**

Run:

```bash
cmd /c "npm run test -- tests/unit/ai/*.test.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/forms/case-editor.tsx src/components/forms/business-finance-sections.tsx tests/unit/ai/*.test.ts
git commit -m "feat: wire bundle drafting into editor"
```

### Task 8: Make preview/export messaging match the new workflow

**Files:**
- Modify: `src/components/export/export-panel.tsx`
- Modify: `src/lib/validation/case-validation.ts`

- [ ] **Step 1: Add failing tests for validation presentation semantics if extracted into helpers**

If you introduce helper functions for categorizing blockers vs warnings, test them directly.

- [ ] **Step 2: Run the relevant tests and confirm failure**

Run:

```bash
cmd /c "npm run test -- tests/unit/validation/*.test.ts"
```

Expected: FAIL only for the new helper tests.

- [ ] **Step 3: Implement minimal presentation changes**

In `src/components/export/export-panel.tsx`:

- keep export blockers for required form facts and layout/financial issues
- add clearer wording that draft generation and preview can still proceed before these are resolved
- if practical, show AI assumption confirmation as a separate informational group rather than a hard blocker

In `src/lib/validation/case-validation.ts`:

- do not weaken required-field logic for export readiness
- only adjust naming/helpers if needed to support clearer UI presentation

- [ ] **Step 4: Re-run validation tests**

Run:

```bash
cmd /c "npm run test -- tests/unit/validation/*.test.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/export/export-panel.tsx src/lib/validation/case-validation.ts tests/unit/validation/*.test.ts
git commit -m "feat: clarify draft vs export readiness messaging"
```

## Chunk 5: End-to-end verification

### Task 9: Regression verification for partial drafting flow

**Files:**
- Modify: `tests/e2e/create-case-and-export.spec.ts` (if existing coverage can absorb the scenario cleanly)
- Or create: `tests/e2e/partial-draft-and-preview.spec.ts`

- [ ] **Step 1: Add a failing e2e scenario**

Cover this path:

1. create a new case
2. leave applicant basics incomplete
3. generate content draft or content + finance assumptions
4. verify preview still renders generated content
5. verify export messaging shows missing facts rather than hiding the draft workflow

- [ ] **Step 2: Run only the new e2e scenario and verify failure**

Run:

```bash
cmd /c "npm run test:e2e -- tests/e2e/partial-draft-and-preview.spec.ts"
```

Expected: FAIL.

- [ ] **Step 3: Make the smallest code adjustments needed to satisfy the scenario**

Do not refactor unrelated form flows during this step.

- [ ] **Step 4: Re-run the targeted e2e test**

Run:

```bash
cmd /c "npm run test:e2e -- tests/e2e/partial-draft-and-preview.spec.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add tests/e2e/partial-draft-and-preview.spec.ts
git commit -m "test: cover partial draft preview workflow"
```

### Task 10: Full verification sweep

**Files:**
- No intentional source changes unless verification exposes a real regression caused by this work.

- [ ] **Step 1: Run unit and integration tests**

Run:

```bash
cmd /c "npm run test"
```

Expected: PASS.

- [ ] **Step 2: Run typecheck**

Run:

```bash
cmd /c "npm run typecheck"
```

Expected: PASS.

- [ ] **Step 3: Run production build**

Run:

```bash
cmd /c "npm run build"
```

Expected: PASS.

- [ ] **Step 4: Run the e2e coverage for main flow plus the new partial-data flow**

Run:

```bash
cmd /c "npm run test:e2e -- tests/e2e/create-case-and-export.spec.ts"
cmd /c "npm run test:e2e -- tests/e2e/partial-draft-and-preview.spec.ts"
```

Expected: PASS.

- [ ] **Step 5: Commit any final verification-driven fixes**

```bash
git add <relevant files>
git commit -m "fix: finalize partial draft workflow"
```

---

Plan complete and saved to `docs/superpowers/plans/2026-05-05-partial-data-ai-drafting-implementation-plan.md`. Ready to execute?
