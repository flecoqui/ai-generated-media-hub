# Feature Specification: Cloud Deployment (US7)

**User Story**: Deployment on Azure Storage Account using az CLI script and Bicep file (Priority: P7)

## Summary

Operators need to deploy the Modern Media Hub static site and bundled media assets to an Azure Storage Account. Deployment must be automated via a CLI script that orchestrates resource provisioning using a Bicep template and uploads the static build outputs.

## Acceptance Criteria

1. **Provisioning**
   - Given valid parameters (`ResourceGroupName`, `Location`, `StorageAccountName`), when the operator runs the deployment script, then the Bicep template is invoked to create or update an Azure Storage Account with static website hosting enabled.
2. **Content Upload**
   - Given an existing storage account with static website hosting enabled, when the script completes, then the latest build artifacts (Next.js static export) and mock media assets are uploaded to the `$web` container without missing files.
3. **Idempotency & Verification**
   - Given the script is re-run with the same parameters, when provisioning commands execute, then existing resources are detected and updated in place without errors, and a final verification step outputs the static website endpoint URL.

## Constraints & Notes

- Deployment must rely on Azure CLI (`az`), Bicep, and standard shell tooling (bash) only.
- The script must fail fast on missing prerequisites (e.g., `az` login, `npm` build failure) and surface actionable error messages.
- Static assets include `out/` (Next.js export) plus the `public/` media dataset; ensure content-type metadata is preserved where applicable.
- The solution must be documented in `README.TXT` with instructions on prerequisites, parameter usage, and verification steps.
