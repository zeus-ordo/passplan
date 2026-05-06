# Partial-Data AI Drafting and Financial-Assumption Generation

## Goal

Allow users to generate and preview substantial application content before completing all applicant basics, while expanding AI support from a few isolated sections to most narrative business fields plus an initial set of financial assumptions.

## Problem Statement

The current workflow is too narrow and too sequential:

- AI section drafting only covers a small subset of narrative sections.
- Users want to explore business-plan content early, before all identity and contact fields are known.
- Preview is already structurally possible with partial data, but the product language and flow still encourage filling basics first.
- Financial generation exists, but it depends on manual assumptions rather than allowing AI to suggest a first-pass baseline.

The desired workflow is:

1. Start with a rough business description.
2. Generate business-plan narrative content immediately.
3. Generate a first-pass finance assumption set.
4. Preview the draft even when required legal/factual fields are still missing.
5. Backfill missing facts gradually before final export.

## Scope

### In scope

- Expand AI generation coverage across narrative sections.
- Add AI-generated finance assumptions.
- Preserve previewability with partial case data.
- Reframe validation so incomplete basics do not block drafting or preview.
- Surface missing facts and AI assumptions clearly in the UI.

### Out of scope

- Fully auto-generating legal identity facts.
- Removing export safeguards for required official-form data.
- Replacing the current storage model.
- Building a new multi-step wizard.

## Product Behavior

### 1. Partial data must not block drafting

Missing applicant basics such as full name, address, phone, email, nationality, date of birth, furigana, or Japanese name must not prevent:

- AI intake merge
- AI narrative generation
- AI finance-assumption generation
- preview page access

These missing fields remain visible as unresolved items that must be completed before high-confidence export.

### 2. Narrative generation coverage expands

AI generation should cover all major text-heavy business-plan fields that can reasonably be drafted from a rough venture description and existing case context.

Target fields:

- `businessProfile.motivation`
- `businessProfile.role`
- `businessProfile.background`
- `businessOutline.summary`
- `businessOutline.salesMethod`
- `businessOutline.suppliersAndCosts`
- `businessOutline.requiredResources`
- `businessOutline.profitabilityReason`
- `activitySchedule` draft rows

Localized content should continue to mirror generated narrative content for the selected document language.

### 3. AI can generate first-pass finance assumptions

AI should produce a finance-assumption draft for:

- `year1Revenue`
- `costRatio`
- `fullTimeHeadcount`
- `partTimeHeadcount`
- `annualFullTimeCostPerPerson`
- `annualPartTimeCostPerPerson`
- `growthRateYear2`
- `growthRateYear3`
- `expenseProfile`

This output is explicitly a planning draft, not a trusted final forecast. The UI must frame it as editable assumptions requiring human confirmation.

### 4. Preview stays available

Preview pages should continue rendering with placeholders such as `—` for unknown facts. Missing required data should be communicated as completeness warnings, not as preview blockers.

### 5. Export remains guarded

Exports should still warn or block when official-form requirements are missing or when layout constraints are invalid. The change is not “export anything regardless of completeness”; it is “draft and preview first, finalize later.”

## Recommended UX

### Editing page actions

Add or consolidate actions around these intents:

- **Generate content draft**
- **Generate content + finance assumptions**

These actions should work even when applicant basics are incomplete.

### User feedback

Show three categories of state clearly:

1. **Missing facts** — information still needed from the user
2. **AI assumptions** — fields drafted or inferred by AI
3. **Ready for review** — content that is present and previewable

### Export review messaging

Separate validation outcomes conceptually:

- missing required official-form facts
- financial consistency issues
- template/layout overflow issues
- AI-generated assumptions awaiting confirmation

This keeps the user from confusing “not ready to file” with “not ready to think.”

## Technical Design

### A. Introduce a broader drafting model

The current `DraftableSection` model is too narrow. Replace or extend it with a richer concept such as:

- section-level generation for each narrative field, or
- grouped generation modes such as `narrativeBundle` and `financeAssumptions`

Recommended approach:

- Keep section-level operations for preview/apply granularity.
- Add a bundle-generation orchestration layer that can generate multiple fields in one user action.

This preserves targeted regeneration while supporting the new “generate a lot at once” workflow.

### B. Add finance-assumption generation primitives

Create a new AI request/response path for finance assumptions rather than overloading the current narrative section result shape.

Recommended model:

- `FinanceAssumptionDraftRequest`
- `FinanceAssumptionDraftResult`

This should return:

- numeric/enum finance assumptions
- unresolved questions
- assumed fields
- optional rationale strings for UI explanation

The existing deterministic three-year finance generator should remain in place and consume these assumptions to produce editable financial values.

### C. Bundle generation orchestration

Add an orchestration layer that:

1. collects structured facts from the current case
2. identifies unresolved/missing data
3. generates all targeted narrative fields
4. optionally generates finance assumptions
5. applies results back into the case draft
6. updates `generationMetadata.unresolvedQuestions` and `generationMetadata.assumedFields`

This orchestration should be callable from a single UI action.

### D. Validation layering

Preserve current validation logic, but clarify its purpose:

- **Drafting validation**: minimal; should almost never block generation
- **Preview validation**: informational only
- **Export validation**: may block download if required

The implementation should avoid using Form 1 / Form 3 identity requirements as any implicit gate for AI drafting.

### E. Preview resilience

The preview page already uses placeholder rendering for many unknown values. That behavior should remain the standard. The design should ensure new generated fields appear even when some legal identity fields are absent.

### F. Assumption traceability

Every generated or inferred field should remain traceable through metadata already present in the model:

- `generationMetadata.unresolvedQuestions`
- `generationMetadata.assumedFields`

If needed, this can be extended later, but the initial change should reuse the existing metadata structure unless a concrete gap appears during implementation.

## File-Level Impact

Likely affected areas:

- `src/lib/ai/section-service.ts`
- `src/lib/ai/section-service-runtime.ts`
- `src/lib/ai/prompts/section-drafting.ts`
- new finance-assumption AI module(s) under `src/lib/ai/`
- `src/components/forms/case-editor.tsx`
- `src/components/forms/business-finance-sections.tsx`
- `src/components/export/export-panel.tsx`
- possibly `src/app/api/cases/[caseId]/ai/section/route.ts`
- possibly a new API route for bundle drafting or finance-assumption drafting
- validation presentation paths using `src/lib/validation/*`

## Error Handling

- If AI generation fails, keep the current case intact and return actionable error messaging.
- If only finance-assumption generation fails, narrative generation results should still be preserved when possible.
- If partial bundle generation succeeds, the UI should show exactly what was updated and what still needs manual input.
- Fallback generation should still work when real AI is unavailable, but should be clearly surfaced as lower-confidence output.

## Testing Strategy

Add or update tests for:

- generating narrative drafts with missing applicant basics
- generating finance assumptions from partial business context
- applying bundle results into the case draft without corrupting existing user-entered data
- preview rendering with partial identity data and generated narrative content
- export blockers remaining intact for required official-form fields
- metadata updates for unresolved questions and assumed fields

## Recommended Implementation Sequence

1. Expand the draft model and prompt inputs.
2. Add finance-assumption draft types and runtime generation.
3. Add bundle orchestration for “generate content” and “generate content + finance assumptions”.
4. Update editor UI actions and status messaging.
5. Refine preview/export messaging so missing facts do not feel like generation failures.
6. Add regression tests.

## Risks

### Over-generation risk

If AI is allowed to fill fact-like fields too aggressively, users may mistake guessed content for confirmed truth. The implementation should keep identity/legal facts conservative and focus generation on editable narrative and planning assumptions.

### Mixed-source state risk

User-entered values, fallback-generated values, and AI-generated values will coexist. The system must avoid silently overwriting confirmed data.

### Finance credibility risk

AI-generated finance assumptions can look authoritative even when they are just placeholders. The UI must label them as draft assumptions requiring confirmation.

## Recommendation

Proceed with the “all narrative fields + finance assumptions” approach using:

- section-level generation primitives
- bundle orchestration for convenience
- preview-always-available workflow
- export-time safeguards retained

This gives the user the early drafting experience they want without collapsing the distinction between exploratory drafting and final filing readiness.
