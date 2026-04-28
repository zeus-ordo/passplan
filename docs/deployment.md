# Deployment Guide

## Recommended deployment shape

### Application server

- Run the Next.js application in production mode.
- Provide persistent file storage for:
  - `data/cases`
  - `data/cases/assets`

### AI provider

For real AI generation, provide:

- `OPENAI_API_KEY`
- `OPENAI_BASE_URL` (optional override)
- `OPENAI_MODEL` (optional override)

Without these values, the application still runs, but it uses fallback heuristics.

### PDF conversion

The current implementation prefers:

1. `soffice` (LibreOffice headless)
2. Microsoft Word COM automation on Windows

For production, you should choose one supported strategy and validate it in your target environment.

## Production startup

```bash
npm install
npm run build
npm run start
```

## Launch checklist

- [ ] `npm install` completed successfully
- [ ] `npm run test` passes
- [ ] `npm run typecheck` passes
- [ ] `npm run build` passes
- [ ] AI environment variables are configured if real generation is required
- [ ] PDF conversion strategy is confirmed (`soffice` or Word COM)
- [ ] `data/cases` and `data/cases/assets` are writable
- [ ] `GET /api/health` returns expected readiness information
- [ ] At least one production smoke export is tested

## Readiness check

Call:

```bash
GET /api/health
```

Confirm:

- AI provider state matches expectations
- file storage paths are available
- supported document languages are present
- `status` is `ready` for the target environment, or any degraded condition is explicitly accepted

## Operational notes

- This project currently uses file-based storage, so multi-instance deployment needs shared storage.
- If you deploy outside Windows, confirm LibreOffice availability for PDF generation.
- If you deploy on Windows, confirm Word COM automation is allowed for the service account.

## Recommended environment variables

```bash
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4.1-mini
PDF_ENGINE=word-com
```

Use `PDF_ENGINE=soffice` when LibreOffice is installed and preferred in production.
