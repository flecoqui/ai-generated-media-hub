````markdown
# Data Model: Cloud Deployment (US7)

## Entities

### DeploymentConfig

| Field | Type | Source | Notes |
|-------|------|--------|-------|
| `resourceGroupName` | string | CLI flag `--resource-group` | Required; must match existing group or the script can create it if absent |
| `location` | string | CLI flag `--location` | Required when creating the resource group/storage account; ignored if resources already exist |
| `storageAccountName` | string | CLI flag `--storage-account` | Must satisfy Azure naming rules (3-24 lowercase alphanumeric) |
| `buildDir` | string | Derived (`.next`/`out`) | Defaults to `out/` after `npm run build`; configurable for future CI runs |
| `assetsDir` | string | Constant (`public/content`) | Source directory for mock media assets uploaded alongside the build |
| `subscriptionId` | string | `az account show` | Optional override to support multi-subscription deployments |

**Validation Rules**:
- Script must fail if any required flag is missing.
- `storageAccountName` must be unique per subscription; collision should trigger informative error.
- Ensure Azure CLI is logged in before proceeding; otherwise exit with status 1.

### BuildArtifact

| Field | Type | Source | Notes |
|-------|------|--------|-------|
| `relativePath` | string | Filesystem walk of `buildDir` | Path used when uploading to `$web` |
| `contentType` | string | Derived from extension | Must map to correct MIME (e.g., `.html` → `text/html`, `.js` → `application/javascript`) |
| `sizeBytes` | number | Filesystem metadata | Used to emit summary and guard against unexpectedly large bundles |
| `hash` | string (sha256) | Optional future enhancement | Enables differential uploads if we add caching |

**Validation Rules**:
- All artifacts must exist before upload; script should abort if `buildDir` is empty.
- Content type mapping covers at least HTML, CSS, JS, JSON, images, audio, video assets.

### StaticAsset

| Field | Type | Source | Notes |
|-------|------|--------|-------|
| `relativePath` | string | Filesystem walk of `public/content` | Mirrors folder structure for media datasets |
| `destinationContainer` | string | Constant (`$web`) | Asset must land in static site container for public availability |
| `contentType` | string | Derived from extension | Preserve MIME for audio/video streaming |
| `cacheControl` | string | Optional override | Allows future tuning; default `public, max-age=3600` |

**Validation Rules**:
- Ensure assets retain directory hierarchy to keep routes correct.
- For large files (>50MB) warn operator but continue, as Azure static sites support up to 500MB per file when using CDN.

### VerificationReport

| Field | Type | Source | Notes |
|-------|------|--------|-------|
| `storageAccountUrl` | string | `az storage account show` | Should point to primary web endpoint |
| `uploadedFileCount` | number | Upload summary | Combine counts from artifacts and static assets |
| `lastDeployedAt` | ISO timestamp | Script runtime | Printed in final output |
| `errors` | string[] | Aggregated from script | Empty array indicates success |

**Validation Rules**:
- Report must always be printed (even on failure) to aid debugging.
- If `errors` non-empty, script exits with non-zero status.

## Data Flow Overview

1. Operator invokes `./scripts/deploy/deploy.sh --resource-group RG --location westeurope --storage-account mmhdeploy`.
2. Script validates prerequisites (`az` logged in, npm available) and composes a `DeploymentConfig` from flags.
3. If needed, Bicep template runs via `az deployment group create`, provisioning or updating the static website-enabled storage account.
4. Next.js build/export populates `buildDir`; assets from `assetsDir` are collected, transformed into `BuildArtifact` and `StaticAsset` entries, and uploaded using `az storage blob upload-batch` with content-type hints.
5. A `VerificationReport` aggregates deployment results, prints the static website endpoint, and ensures the CLI status reflects success or failure.
````