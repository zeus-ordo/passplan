# Entrepreneur Visa Document Generator

This project generates entrepreneur visa application documents from a single structured case.

## Core capabilities

- Multilingual UI: zh-TW / en / ja
- AI-assisted intake and section drafting
- Official Word template filling
- DOCX, PDF, and ZIP export
- Resume photo upload and Form 3 image embedding
- Validation, preview, and dashboard workflows

## Local development

```bash
npm install
npm run dev
```

## Verification commands

```bash
npm run test
npm run typecheck
npm run build
npm run test:e2e -- tests/e2e/create-case-and-export.spec.ts
```

## Runtime requirements

- Node.js
- Microsoft Word COM automation on Windows **or** LibreOffice (`soffice`) for PDF conversion
- File system write access for `data/cases` and `data/cases/assets`
- Optional OpenAI-compatible API credentials for real AI generation

## Production readiness

Call:

```bash
GET /api/health
```

Key fields:

- `status`: `ready` or `degraded`
- `readyForProduction`: boolean
- `runtime.ai`
- `runtime.pdf`
- `runtime.storage`

If AI credentials are missing, the app still works, but health will report a degraded state because it relies on fallback generation.

## Environment variables

Copy `.env.example` and fill what you need:

- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`
- `OPENAI_MODEL`

If no API key is set, the app falls back to heuristic draft generation.

## Health endpoint

Use:

```bash
GET /api/health
```

It reports runtime status for AI, PDF conversion assumptions, storage mode, supported document languages, and overall production readiness.

## Additional docs

- `docs/deployment.md`
- `docs/operations.md`
- `docs/handoff.md`
- `docs/final-delivery.md`
- `docs/launch-checklist.md`
- `docs/features-and-limitations.md`
