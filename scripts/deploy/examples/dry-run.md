# CI Dry-Run Example

Use this snippet to validate deployment prerequisites inside a continuous integration pipeline without provisioning resources:

```bash
npm ci
npm run build

npm run deploy:azure -- \
  --resource-group $AZURE_RESOURCE_GROUP \
  --location $AZURE_LOCATION \
  --storage-account $AZURE_STORAGE_ACCOUNT \
  --dry-run --skip-media
```

Recommendations:
- Authenticate the Azure CLI ahead of time using `az login --service-principal` and exported `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, and `AZURE_CLIENT_SECRET`.
- Use `--skip-media` to speed up validation when blob uploads are unnecessary.
- Capture the script exit code to gate subsequent stages; non-zero indicates missing prerequisites or configuration issues.
