# Operations Guide

## Daily checks

1. Call `GET /api/health`
2. Confirm:
   - `status` is acceptable for the environment
   - `runtime.ai.provider` matches expectations
   - `runtime.pdf.configuredEngine` matches the deployed strategy
   - storage paths are correct

## When AI output quality drops

1. Check whether the environment is using `fallback-only`
2. Verify `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `OPENAI_MODEL`
3. Re-run the relevant draft in the UI and compare current vs suggested content

## When PDF export fails

1. Check `PDF_ENGINE`
2. If using `soffice`, verify LibreOffice is installed and available on PATH
3. If using `word-com`, verify the Windows service account can automate Word
4. Re-check `GET /api/health`

## When template output looks broken

1. Run template coverage tests
2. Check template version metadata in `src/lib/documents/templates.ts`
3. Compare working template vs official source template
4. Rebuild the prepared templates if needed

## Core verification commands

```bash
npm run test
npm run typecheck
npm run build
npm run test:e2e -- tests/e2e/create-case-and-export.spec.ts
```
