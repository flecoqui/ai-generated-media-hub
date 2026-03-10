#!/usr/bin/env bash

# Utility helpers for validating deployment prerequisites before running the
# Azure Storage automation.

# shellcheck disable=SC2164               # Upstream scripts control directory usage

require_command() {
  local binary="$1"
  if ! command -v "$binary" >/dev/null 2>&1; then
    echo "Missing required command: $binary" >&2
    return 1
  fi
  return 0
}

ensure_az_login() {
  if ! az account show >/dev/null 2>&1; then
    echo "Azure CLI is not logged in. Run 'az login' and retry." >&2
    return 1
  fi
  return 0
}

ensure_bicep_support() {
  if az bicep version >/dev/null 2>&1; then
    return 0
  fi

  if command -v bicep >/dev/null 2>&1; then
    return 0
  fi

  echo "Bicep CLI not available. Install via 'az bicep install' or standalone package." >&2
  return 1
}

ensure_node_tooling() {
  if ! node --version >/dev/null 2>&1; then
    echo "Node.js 18+ is required to build the static site." >&2
    return 1
  fi

  if ! npm --version >/dev/null 2>&1; then
    echo "npm 10+ is required to run build scripts." >&2
    return 1
  fi

  return 0
}

check_prerequisites() {
  local status=0

  require_command "az" || status=1
  ensure_az_login || status=1
  ensure_bicep_support || status=1
  ensure_node_tooling || status=1

  if [ "$status" -ne 0 ]; then
    echo "Prerequisite validation failed." >&2
    return "$status"
  fi

  return 0
}
