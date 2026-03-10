# Deployment Tooling

This directory contains automation for deploying the Modern Media Hub static export to Azure Storage:

- `deploy.sh` – orchestrates prerequisite checks, Bicep provisioning, and blob uploads
- `lib/` – shared shell helpers (prerequisite checks, Azure blob helpers)
- `templates/` – infrastructure as code artifacts such as the storage account Bicep module

## Prerequisites

- Node.js 18 LTS and npm 10+
- Azure CLI 2.60+ with `az login` to the target subscription
- Bicep support installed (`az bicep install`)

## Usage

Run directly:

```
./scripts/deploy/deploy.sh \
	--resource-group <ResourceGroupName> \
	--location <AzureRegion> \
	--storage-account <StorageAccountName>
```

Or via npm:

```
npm run deploy:azure -- \
	--resource-group <ResourceGroupName> \
	--location <AzureRegion> \
	--storage-account <StorageAccountName>
```

Optional flags:
- `--skip-build` reuse an existing `out/` folder
- `--skip-media` omit uploading `public/content`
- `--dry-run` validate prerequisites without provisioning or uploads

The script will create the resource group automatically when it does not exist. If the group already
exists in a different region, the existing location is reused.
Storage account names are globally unique; the script will stop early if the requested name is
already bound to another resource group or subscription.
After provisioning, the script attempts to assign the signed-in identity the **Storage Blob Data
Contributor** role on the target storage account. If role assignment fails (for example due to
insufficient directory permissions), grant the role manually before retrying uploads.

## Troubleshooting

- `Static website is not enabled` – rerun deployment to ensure the Bicep template completes, or verify the storage account matches the name provided
- `az account show` failure – run `az login` and re-run the script
- Upload failures – confirm the account allows blob public access and that your identity has `Storage Blob Data Contributor`
- Missing build directory – run `npm run build` or drop the `--skip-build` flag

## Cleanup

Remove the resource group to delete all deployment artifacts:

```
az group delete --name <ResourceGroupName> --yes --no-wait
```

To remove only the static website content while keeping the account:

```
az storage blob delete-batch \
	--auth-mode login \
	--account-name <StorageAccountName> \
	--source '$web'
```
