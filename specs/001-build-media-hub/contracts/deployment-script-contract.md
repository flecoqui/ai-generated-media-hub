````markdown
# Deployment Script Contract

## Overview

The Azure deployment tooling provisions and updates a Static Website-enabled Storage Account and uploads the Next.js build artifacts plus `public/content` assets. All automation is executed via Bash using the Azure CLI and a supporting Bicep template.

## CLI Invocation

```
./scripts/deploy/deploy.sh \
  --resource-group <ResourceGroupName> \
  --location <AzureRegion> \
  --storage-account <StorageAccountName>
```

### Parameters

| Flag | Required | Description | Validation |
|------|----------|-------------|------------|
| `--resource-group` | Yes | Target resource group name | Must exist or be created within the script before deployment |
| `--location` | Yes | Azure region (e.g., `westeurope`, `eastus2`) | Must be a valid Azure location acceptable for Storage Accounts |
| `--storage-account` | Yes | Storage account name | Lowercase alphanumeric, 3-24 chars, unique in Azure |

### Behavior Guarantees

1. Enables static website hosting on the target storage account (creates `$web` container) if not already active.
2. Builds the Next.js project (`npm run build`) and stages output under `out/` plus media assets from `public/content`.
3. Uses `az storage blob upload-batch` with `--overwrite` to ensure idempotent uploads.
4. Outputs the static website endpoint on success for validation and smoke testing.

### Failure Modes

- Missing Azure CLI authentication halts execution with actionable message.
- Invalid parameter values (name length, unsupported region) return non-zero exit code with CLI error details.
- Network interruptions during upload rethrow exit code for rerun; repeatable without manual cleanup.

## Bicep Contract

The Bicep template accepts the same three parameters (`resourceGroupName`, `location`, `storageAccountName`) and provisions:

- Storage account using `Standard_LRS` SKU with static website capability enabled
- Optional tags for environment and project (configurable via template variables)
- Output `staticEndpoint` for the deployment script to surface post-provisioning

All resources must be declared with `existing` modifiers when rerun to avoid duplicate provisioning.
````
