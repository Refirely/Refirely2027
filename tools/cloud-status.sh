#!/usr/bin/env bash
# Read only. No account names, credentials, bucket names or documents in output.
set -eu
export CLOUDSDK_CORE_DISABLE_PROMPTS=1
project=refirely2026
db=ai-studio-refirelywhereyou-d4069d3a-9327-4f47-b892-ddea95bbd6c0
cloud() { gcloud "$@" --project="$project" --quiet 2>/dev/null; }
if [ "$(cloud projects describe "$project" --format='value(lifecycleState)')" != ACTIVE ]; then
  echo 'Project access unconfirmed. Check the Google account selected for Cloud Shell.'
  exit 1
fi
echo 'ReFIREly project accessible'
if region=$(cloud firestore databases describe --database="$db" --format='value(locationId)') && [ "$region" = asia-south1 ]; then
  echo 'Expected Firestore database confirmed in Mumbai'
else
  echo 'Expected Firestore database or region unconfirmed'
fi
if services=$(cloud services list --enabled --format='value(config.name)'); then
  for service in run cloudbuild artifactregistry secretmanager cloudscheduler storage; do
    if grep -Fxq "$service.googleapis.com" <<<"$services"; then
      echo "$service enabled"
    else
      echo "$service absent from enabled services"
    fi
  done
else
  echo 'Service list unavailable'
fi
