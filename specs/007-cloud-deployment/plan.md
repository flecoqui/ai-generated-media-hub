# Implementation Plan: Cloud Deployment (US7)

**Branch**: `007-cloud-deployment` | **Date**: 2025-10-28 | **Spec**: [`specs/007-cloud-deployment/spec.md`](./spec.md)
**Input**: Feature specification from `/specs/007-cloud-deployment/spec.md`

## Summary

Automate deployment of the Modern Media Hub static Next.js site to Azure Storage. A bash script will build the site, invoke an Azure CLI + Bicep provisioning flow, upload the static export and media assets, and emit the website endpoint with clear failure handling.

## Technical Context

**Language/Version**: TypeScript (Next.js 14 on Node.js 18) for the site; Bash + Azure CLI 2.60+; Bicep 0.27+  
**Primary Dependencies**: Next.js, npm scripts (`npm run build`), Azure CLI (`az deployment group` / `az storage`), Bicep templates  
**Storage**: Azure Storage Account static website (`$web` container) for build artifacts and media assets  
**Testing**: `npm run lint`, `npm test`, deployment script dry-run validation, `az storage blob list` verification step  
**Target Platform**: Azure Storage static website, executed from a Linux-compatible shell environment with Azure CLI installed  
**Project Type**: Web application (static front-end with deployment tooling)  
**Performance Goals**: Deployment completes within 10 minutes for full dataset; script emits endpoint URL and exits non-zero on failure  
**Constraints**: Must rely on Azure CLI + Bicep only; fail fast on missing prerequisites; idempotent reruns; preserve content-type metadata for static assets  
**Scale/Scope**: Single static site, ~50–100MB of bundled assets uploaded per deployment

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project constitution file is currently a placeholder without ratified principles (all sections `NEEDS CLARIFICATION`). No explicit governance gates are defined, so there are no blocking violations for this feature. Flag: once the constitution is populated, re-run compliance.

## Project Structure

### Documentation (this feature)

```
specs/007-cloud-deployment/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```
app/
├── (media)/...
├── components/
├── globals.css
└── layout.tsx

public/
├── content/
└── images/

scripts/
├── parse-m3u-channels.js
├── validate-tv-channels.js
└── deploy/             # <--- new deployment tooling will live here

content/
└── media/...           # source mock assets consumed during export

tests/
└── e2e/

specs/
└── 007-cloud-deployment/

package.json
next.config.mjs
README.TXT
```

**Structure Decision**: Monorepo housing a Next.js 14 app router project at root. Deployment automation will reside under `scripts/deploy/` with associated Bicep templates and documentation updates in `README.TXT`.

## Complexity Tracking

No constitution violations identified; complexity log not required at this time.
frontend/

├── src/
