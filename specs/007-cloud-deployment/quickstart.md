````markdown
# Quickstart: Cloud Deployment (US7)

## Prerequisites

- Node.js 18 LTS and npm 10+
- Azure CLI 2.60+ with `az login` completed for target subscription
- Bicep CLI 0.27+ (bundled with Azure CLI) or standalone installation
- Contributor access to the resource group that will host the storage account

## 1. Install dependencies

```
npm install
```

## 2. Build the static site

```
npm run build
```

- Emits the static export under `out/` because `next.config.mjs` sets `output: 'export'`
- Validates build success before provisioning resources

## 3. Run the deployment script

```
./scripts/deploy/deploy.sh \
  --resource-group <ResourceGroupName> \
  --location <AzureRegion> \
  --storage-account <StorageAccountName>
```

or via npm:

```
npm run deploy:azure -- \
  --resource-group <ResourceGroupName> \
  --location <AzureRegion> \
  --storage-account <StorageAccountName>
```

- Provision or update the Azure Storage account via Bicep
- Enable static website hosting and upload `out/` plus `public/content`
- Prints the static website endpoint on success
- Optional flags: `--skip-build`, `--skip-media`, `--dry-run`
- Automatically creates the resource group if it does not exist; reuses existing group location when provided
- Storage account names must be globally unique—choose a name not already in use
- Assigns the signed-in identity the **Storage Blob Data Contributor** role when possible

## 4. Verify the deployment

1. Open the emitted endpoint URL in a browser
2. Walk through media categories (photos, videos, radio, TV) to ensure assets load
3. Optional: run `az storage blob list --container-name '$web' --account-name <StorageAccountName>` to confirm uploaded file count

## 5. Rerun for idempotency (optional)

```
./scripts/deploy/deploy.sh \
  --resource-group <ResourceGroupName> \
  --location <AzureRegion> \
  --storage-account <StorageAccountName> \
  --dry-run
```

- Use `--dry-run` to validate prerequisites without altering resources
- Re-run without `--dry-run` to confirm idempotent provisioning and uploads
````