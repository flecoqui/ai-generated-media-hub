````markdown
# Research Log: Cloud Deployment (US7)

## Findings

- **Decision**: Build deployment automation around a Bash entrypoint that orchestrates `npm` build/export, Bicep provisioning, and Azure Storage uploads
  - **Rationale**: Keeps the workflow in line with user story requirements (CLI script + Bicep), leverages existing npm scripts, and remains portable for CI or local execution on Linux/macOS
  - **Alternatives considered**: Node.js script (adds dependency management overhead and diverges from requested bash tooling), GitHub Actions-only deployment (limits developer-controlled manual runs)

- **Decision**: Provision infrastructure with a dedicated Bicep template that handles resource group-scoped storage account creation and static website enablement
  - **Rationale**: Bicep offers declarative idempotent provisioning, integrates directly with `az deployment group create`, and provides parameter validation to guard against misconfigured names/locations
  - **Alternatives considered**: Direct `az storage account create` CLI calls (harder to maintain as resource set grows), Terraform (heavier setup and outside requested toolchain)

- **Decision**: Upload artifacts using `az storage blob upload-batch` with `--destination $web` and explicit `--content-type` hints for known file families
  - **Rationale**: Batch upload reduces per-file invocations, supports idempotent syncing, and allows metadata overrides to preserve MIME types required by static website hosting
  - **Alternatives considered**: `az storage blob sync` (currently in preview and has inconsistent metadata support), manual `az storage blob upload` loops (slower and easier to misconfigure)

- **Decision**: Collect required parameters (`RESOURCE_GROUP`, `LOCATION`, `STORAGE_ACCOUNT`) via environment flags and document them in `README.TXT`
  - **Rationale**: Flags align with the user story, simplify CI secret injection, and allow the script to be rerun with consistent values without editing source files
  - **Alternatives considered**: Interactive prompts (break automation), configuration JSON files (extra parsing logic and potential secrets leakage)

- **Open Questions**: Need confirmation on preferred Azure region defaults and whether custom domains/certificate binding are in scope. (Flagged as informational follow-up, not blocking current story.)
````