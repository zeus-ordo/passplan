# Features and Limitations

## Features

### Case management

- Create entrepreneur visa application cases
- Store case title, status, and update time
- Search and filter recent cases on the dashboard

### Editing workflows

- Applicant metadata editing
- Resume editing with repeatable academic, work, and qualification rows
- Business summary and operations editing
- Timeline editing
- Multi-year finance editing

### AI support

- AI intake from free-form business description
- Section regeneration
- Diff preview before applying regenerated draft
- Fallback heuristics when no real AI provider is configured

### Document generation

- Official Word template usage
- DOCX export
- PDF export
- ZIP bundle export
- Multilingual export selection
- Resume photo embedding into Form 3

### Validation and preview

- Required-field validation
- Financial validation
- Layout/row-limit validation
- Preview page with language switching
- Validation blocker links back to editor sections

### Operations

- Runtime health endpoint
- Deployment guide
- Operations guide
- Handoff guide

## Current limitations

### Infrastructure

- File-based storage only; no database backend yet
- Multi-instance deployment requires shared storage strategy

### PDF generation

- Depends on LibreOffice or Word COM availability in the target environment
- Environment differences may affect export reliability

### AI

- Real AI generation depends on OpenAI-compatible credentials
- Fallback generation is functional but lower quality than real provider output

### Templates

- Official templates are integrated, but template updates still require maintenance work
- Placeholder coverage is tracked, but official upstream template changes can still break mappings

### Testing scope

- Core flows are covered
- Not every edge case or deployment-specific runtime scenario is fully automated

### Product scope

- No multi-user collaboration
- No authentication system
- No database-backed audit log
- No formal admin panel
