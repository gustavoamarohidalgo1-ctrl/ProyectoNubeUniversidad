#!/usr/bin/env bash
set -euo pipefail

: "${AZURE_RESOURCE_GROUP:?Define el grupo de recursos de tu laboratorio}"
: "${AZURE_VM:?Define el nombre de tu VM}"
az vm deallocate --resource-group "$AZURE_RESOURCE_GROUP" --name "$AZURE_VM" --output none
az vm get-instance-view --resource-group "$AZURE_RESOURCE_GROUP" --name "$AZURE_VM" \
  --query 'instanceView.statuses[?starts_with(code, `PowerState/`)].displayStatus' --output tsv
