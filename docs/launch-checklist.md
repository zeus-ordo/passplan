# Production Launch Checklist

## Build and test

- [ ] `npm install`
- [ ] `npm run test`
- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] `npm run test:e2e -- tests/e2e/create-case-and-export.spec.ts`

## Environment

- [ ] `.env` created from `.env.example`
- [ ] `OPENAI_API_KEY` configured if real AI generation is required
- [ ] `OPENAI_BASE_URL` verified if using a custom provider
- [ ] `OPENAI_MODEL` verified
- [ ] `PDF_ENGINE` explicitly chosen for deployment target

## Runtime dependencies

- [ ] File system is writable for `data/cases`
- [ ] File system is writable for `data/cases/assets`
- [ ] LibreOffice is installed and on PATH **or** Word COM is available for the service account

## Readiness checks

- [ ] `GET /api/health` returns HTTP 200
- [ ] `status` is acceptable for target environment
- [ ] `readyForProduction` is understood and reviewed
- [ ] `runtime.ai.provider` matches deployment expectations
- [ ] `runtime.pdf.configuredEngine` matches deployment expectations

## Functional smoke checks

- [ ] Create a new case
- [ ] Save applicant information
- [ ] Run AI intake once
- [ ] Preview at least one language version
- [ ] Export DOCX bundle
- [ ] Export PDF bundle
- [ ] Upload a resume photo and confirm Form 3 generation still succeeds

## Handoff / support

- [ ] `docs/deployment.md` reviewed
- [ ] `docs/operations.md` reviewed
- [ ] `docs/handoff.md` reviewed
