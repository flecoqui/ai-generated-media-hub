````markdown
# Quickstart: Modern Media Hub Experience

## Prerequisites

- Node.js 18 LTS and npm 10+
- Azure CLI 2.60+ with access to target subscription
- Modern browser for responsive/mobile verification

## 1. Install dependencies

```
npm install
```

## 2. Run development server

```
npm run dev
```

- Visit `http://localhost:3000`
- Toggle between desktop and mobile breakpoints to validate responsive layout
- Navigate into folders to ensure `content.json` data is loading correctly

## 3. Execute automated tests

```
npm run test            # Jest unit/integration suite
npm run test:e2e        # Playwright end-to-end media flows
```

## 4. Build static site

```
npm run build           # Emits static assets under out/
```

## 5. Deploy to Azure Storage static site

```
./scripts/deploy/deploy.sh \
  --resource-group <ResourceGroupName> \
  --location <AzureRegion> \
  --storage-account <StorageAccountName>
```

- Script provisions storage account via Bicep if needed
- Uploads `/out` directory along with `public/content` assets
- Prints static site endpoint for smoke testing

## 6. Verify deployment

1. Open the endpoint URL in desktop and mobile browsers
2. Confirm media navigation, playback controls, and icon-only UI render correctly
3. Spot-check a subset of photos, audios, videos, radios, and TV channels for correct asset loading
````
