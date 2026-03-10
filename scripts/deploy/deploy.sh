#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
LIB_DIR="$SCRIPT_DIR/lib"

# shellcheck source=lib/prerequisites.sh
source "$LIB_DIR/prerequisites.sh"
# shellcheck source=lib/azure_storage.sh
source "$LIB_DIR/azure_storage.sh"

usage() {
  cat <<'EOF'
Usage: ./scripts/deploy/deploy.sh \
  --resource-group <ResourceGroupName> \
  --location <AzureRegion> \
  --storage-account <StorageAccountName> [options]

Options:
  --skip-build            Skip running npm build/export (expects ./out to exist)
  --skip-media            Skip uploading public/content assets
  --dry-run               Validate prerequisites and parameters without provisioning or uploads
  --help, -h              Show this message
EOF
}

RESOURCE_GROUP=""
LOCATION=""
STORAGE_ACCOUNT=""
RUN_BUILD=1
UPLOAD_MEDIA=1
DRY_RUN=0
indexDocument="index.html" 
errorDocument="404.html" 

ensure_static_website_enabled(){
websiteEnabled=$(az storage blob service-properties show --account-name "$STORAGE_ACCOUNT" --auth-mode login --query "staticWebsite.enabled" --auth-mode login)

if [ "$websiteEnabled" != "true" ]; then
  az storage blob service-properties update \
    --account-name "$STORAGE_ACCOUNT" \
    --static-website \
    --index-document "$indexDocument" \
    --404-document "$errorDocument" --auth-mode login
fi
}


ensure_blob_role_assignment() {
  local scope role user_type assignee assignment_success assigned_count

  scope=$(az storage account show \
    --name "$STORAGE_ACCOUNT" \
    --resource-group "$RESOURCE_GROUP" \
    --query id \
    --output tsv 2>/dev/null)

  if [[ -z "$scope" ]]; then
    log_warn "Unable to resolve storage account scope for role assignment; skipping automatic grant."
    return
  fi

  role="Storage Blob Data Contributor"
  user_type=$(az account show --query "user.type" --output tsv 2>/dev/null)

  if [[ "$user_type" == "managedIdentity" ]]; then
    assignee=$(az account show --query "user.assignedIdentityInfo.principalId" --output tsv 2>/dev/null)
    if [[ -z "$assignee" || "$assignee" == "None" ]]; then
      log_warn "Managed identity principal id not available; grant '$role' manually if uploads fail."
      return
    fi

    log_info "Ensuring current identity has '$role' on storage account"
    if ! az role assignment create \
      --role "$role" \
      --assignee-object-id "$assignee" \
      --assignee-principal-type ServicePrincipal \
      --scope "$scope" \
      --only-show-errors >/dev/null 2>&1; then
      assigned_count=$(az role assignment list \
        --role "$role" \
        --assignee-object-id "$assignee" \
        --scope "$scope" \
        --query "length([])" \
        --output tsv 2>/dev/null || echo "0")
      if [[ ${assigned_count:-0} -ge 1 ]]; then
        log_info "Role '$role' already assigned to current identity."
        sleep 60
      else
        log_warn "Automatic role assignment failed. Please grant '$role' manually if uploads continue to fail."
      fi
    else
      log_info "Role '$role' assigned to current identity."
    fi

    return
  fi

  assignee=$(az account show --query "user.name" --output tsv 2>/dev/null)
  if [[ -z "$assignee" || "$assignee" == "None" ]]; then
    log_warn "Unable to resolve signed-in identity; grant '$role' manually if uploads fail."
    return
  fi

  log_info "Ensuring current identity has '$role' on storage account"
  if ! az role assignment create \
    --role "$role" \
    --assignee "$assignee" \
    --scope "$scope" \
    --only-show-errors >/dev/null 2>&1; then
    assigned_count=$(az role assignment list \
      --role "$role" \
      --assignee "$assignee" \
      --scope "$scope" \
      --query "length([])" \
      --output tsv 2>/dev/null || echo "0")
    if [[ ${assigned_count:-0} -ge 1 ]]; then
      log_info "Role '$role' already assigned to current identity."
    else
      log_warn "Automatic role assignment failed. Please grant '$role' manually if uploads continue to fail."
    fi
  else
    log_info "Role '$role' assigned to current identity."
  fi
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --resource-group)
      RESOURCE_GROUP="$2"
      shift 2
      ;;
    --location)
      LOCATION="$2"
      shift 2
      ;;
    --storage-account)
      STORAGE_ACCOUNT="$2"
      shift 2
      ;;
    --skip-build)
      RUN_BUILD=0
      shift 1
      ;;
    --skip-media)
      UPLOAD_MEDIA=0
      shift 1
      ;;
    --dry-run)
      DRY_RUN=1
      shift 1
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ -z "$RESOURCE_GROUP" || -z "$LOCATION" || -z "$STORAGE_ACCOUNT" ]]; then
  echo "Missing required arguments." >&2
  usage
  exit 1
fi

log_info "Validating prerequisites"
check_prerequisites

if [[ "$RUN_BUILD" -eq 1 ]]; then
  log_info "Running npm build"
  (cd "$REPO_ROOT" && npm run build)
else
  log_info "Skipping npm build as requested"
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  log_info "Dry run requested. Skipping provisioning and uploads."
  exit 0
fi

log_info "Ensuring resource group '$RESOURCE_GROUP' exists"
group_exists=$(az group exists --name "$RESOURCE_GROUP" --output tsv)
if [[ "$group_exists" != "true" ]]; then
  log_info "Resource group not found. Creating in $LOCATION."
  az group create \
    --only-show-errors \
    --name "$RESOURCE_GROUP" \
    --location "$LOCATION" \
    >/dev/null
else
  existing_location=$(az group show --name "$RESOURCE_GROUP" --query location --output tsv)
  if [[ -n "$existing_location" && "$existing_location" != "$LOCATION" ]]; then
    log_warn "Resource group exists in '$existing_location'. Using existing location instead of '$LOCATION'."
    LOCATION="$existing_location"
  fi
fi

log_info "Validating storage account name '$STORAGE_ACCOUNT'"
if az storage account show --name "$STORAGE_ACCOUNT" --query "name" --output tsv >/dev/null 2>&1; then
  existing_account_rg=$(az storage account show --name "$STORAGE_ACCOUNT" --query "resourceGroup" --output tsv)
  if [[ "$existing_account_rg" != "$RESOURCE_GROUP" ]]; then
    log_error "Storage account '$STORAGE_ACCOUNT' already exists in resource group '$existing_account_rg'. Choose a different name or target that group."
    exit 1
  else
    log_info "Storage account already exists in '$RESOURCE_GROUP'; deployment will update settings in-place."
  fi
else
  name_available=$(az storage account check-name --name "$STORAGE_ACCOUNT" --query "nameAvailable" --output tsv)
  if [[ "$name_available" != "true" ]]; then
    reason=$(az storage account check-name --name "$STORAGE_ACCOUNT" --query "reason" --output tsv)
    message=$(az storage account check-name --name "$STORAGE_ACCOUNT" --query "message" --output tsv)
    log_error "Storage account name '$STORAGE_ACCOUNT' is unavailable (reason: $reason). $message"
    exit 1
  fi
fi

log_info "Deploying storage account via Bicep"
az deployment group create \
  --only-show-errors \
  --resource-group "$RESOURCE_GROUP" \
  --template-file "$SCRIPT_DIR/templates/storage-static-website.bicep" \
  --parameters \
      storageAccountName="$STORAGE_ACCOUNT" \
      location="$LOCATION" \
      indexDocument="$indexDocument" \
      errorDocument="$errorDocument" \
  >/dev/null

ensure_blob_role_assignment

ensure_static_website_enabled

if [[ ! -d "$REPO_ROOT/out" ]]; then
  log_error "Static export directory '$REPO_ROOT/out' not found. Run npm run build first or remove --skip-build."
  exit 1
fi

web_upload_count=$(upload_directory "$REPO_ROOT/out" "$STORAGE_ACCOUNT" '$web')

media_upload_count=0
if [[ "$UPLOAD_MEDIA" -eq 1 ]]; then
  if [[ -d "$REPO_ROOT/public/content" ]]; then
    media_upload_count=$(upload_directory "$REPO_ROOT/public/content" "$STORAGE_ACCOUNT" '$web')
  else
    log_warn "public/content directory not found; skipping media asset upload."
  fi
else
  log_info "Skipping media asset upload as requested"
fi

total_files=$((web_upload_count + media_upload_count))
endpoint_url=$(fetch_static_website_endpoint "$STORAGE_ACCOUNT")

cat <<EOF
Deployment complete!
--------------------
Resource Group : $RESOURCE_GROUP
Storage Account: $STORAGE_ACCOUNT
Region         : $LOCATION
Web Files      : $web_upload_count
Media Files    : $media_upload_count
Total Uploaded : $total_files
Endpoint URL   : $endpoint_url
EOF
