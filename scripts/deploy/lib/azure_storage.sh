#!/usr/bin/env bash

# Helper functions for interacting with Azure Storage during static site deployment.

log_info() {
  echo "[INFO] $*" >&2
}

log_warn() {
  echo "[WARN] $*" >&2
}

log_error() {
  echo "[ERROR] $*" >&2
}

# Derive MIME type from file extension. Falls back to application/octet-stream.
detect_content_type() {
  local file_path="$1"
  local extension
  extension="${file_path##*.}"
  extension="${extension,,}"  # Normalize to lowercase

  case "$extension" in
    html) echo "text/html" ;;
    htm) echo "text/html" ;;
    css) echo "text/css" ;;
    js) echo "application/javascript" ;;
    json) echo "application/json" ;;
    svg) echo "image/svg+xml" ;;
    png) echo "image/png" ;;
    jpg|jpeg) echo "image/jpeg" ;;
    gif) echo "image/gif" ;;
    webp) echo "image/webp" ;;
    mp3) echo "audio/mpeg" ;;
    flac) echo "audio/flac" ;;
    aac) echo "audio/aac" ;;
    m3u8) echo "application/vnd.apple.mpegurl" ;;
    mpd) echo "application/dash+xml" ;;
    mp4) echo "video/mp4" ;;
    m4v) echo "video/x-m4v" ;;
    txt) echo "text/plain" ;;
    xml) echo "application/xml" ;;
    ics) echo "text/calendar" ;;
    *)
      if command -v file >/dev/null 2>&1; then
        file --brief --mime-type "$file_path"
      else
        echo "application/octet-stream"
      fi
      ;;
  esac
}

ensure_static_website_enabled() {
  local account_name="$1"
  local web_url

  web_url=$(az storage account show \
    --name "$account_name" \
    --query "primaryEndpoints.web" \
    --output tsv 2>/dev/null)

  if [ -z "$web_url" ] || [ "$web_url" == "" ]; then
    log_error "Static website is not enabled on storage account '$account_name'. Run the Bicep deployment first."
    return 1
  fi

  return 0
}

upload_directory() {
  local source_dir="$1"
  local account_name="$2"
  local container_name="$3"

  if [ ! -d "$source_dir" ]; then
    log_error "Source directory '$source_dir' does not exist."
    return 1
  fi

  ensure_static_website_enabled "$account_name" || return 1

  local uploaded=0
  while IFS= read -r -d '' file_path; do
    local relative_path
    relative_path="${file_path#$source_dir/}"
    local content_type
    content_type=$(detect_content_type "$file_path")

    log_info "Uploading $relative_path ($content_type)"
    if ! az storage blob upload \
      --auth-mode login \
      --account-name "$account_name" \
      --container-name "$container_name" \
      --overwrite true \
      --name "$relative_path" \
      --file "$file_path" \
      --content-type "$content_type" \
      --only-show-errors >/dev/null; then
      log_error "Failed to upload '$relative_path'."
      return 1
    fi

    uploaded=$((uploaded + 1))
  done < <(find "$source_dir" -type f -print0)

  echo "$uploaded"
  return 0
}

fetch_static_website_endpoint() {
  local account_name="$1"
  az storage account show \
    --name "$account_name" \
    --query "primaryEndpoints.web" \
    --output tsv
}
