# Handoff Guide

## What this system does

This application collects entrepreneur visa application data once and produces official-layout DOCX/PDF documents with multilingual content support, AI-assisted drafting, and export validation.

## Important implementation constraints

- Official Word templates are part of the rendering pipeline
- File storage is currently the production path
- PDF conversion depends on `soffice` or Word COM
- AI generation can run in `openai-compatible` or `fallback-only` mode

## Where to look first

- `src/lib/schema/case-schema.ts` — canonical data model
- `src/lib/documents/*` — template mapping and export
- `src/components/forms/*` — editing experience
- `src/lib/runtime/environment.ts` — deployment/runtime status
- `docs/deployment.md` — launch guidance
- `docs/operations.md` — operational workflow

## Highest-risk areas

1. Template changes
2. PDF engine differences across environments
3. AI quality and fallback visibility
4. File-based storage limits for scaling

## Before making major changes

1. Run tests
2. Run typecheck
3. Run build
4. Run the main e2e flow
5. Check `/api/health`
