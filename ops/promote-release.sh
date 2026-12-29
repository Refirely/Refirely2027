#!/usr/bin/env bash
set -euo pipefail
project=refirely2026
service=commerce-live-api
region=asia-south1
api=https://commerce-live-api-795180907285.asia-south1.run.app
[[ "$(gcloud auth list --filter=status:ACTIVE --format='value(account)')" == commerce-prod-deployer@refirely2026.iam.gserviceaccount.com ]]
if [[ "$COMPONENT" == hosting ]]; then
  [[ "$EXPECTED_INDEX" =~ ^[0-9a-f]{64}$ ]]
  [[ "$(curl -fsS https://refirely.com/ | sha256sum | cut -d' ' -f1)" == "$EXPECTED_INDEX" ]]
  "$RUNNER_TEMP/firebase/node_modules/.bin/firebase" deploy --only hosting --project "$project" --non-interactive
  for attempt in {1..10}; do
    if curl -fsS https://refirely.com/ | cmp - dist/index.html; then
      curl -fsS https://refirely.com/dossier/albania >/dev/null
      curl -fsS https://refirely.com/dossiers >/dev/null
      exit 0
    fi
    sleep 6
  done
  exit 1
fi
[[ "$COMPONENT" == commerce ]]
[[ "$EXPECTED_REVISION" =~ ^commerce-live-api-[a-z0-9-]+$ ]]
flags=(--region="$region" --project="$project" --quiet)
check_current(){
  gcloud run services describe "$service" "${flags[@]}" --format=json | jq -e --arg old "$EXPECTED_REVISION" '(.status.traffic|length)==1 and .status.traffic[0].revisionName==$old and .status.traffic[0].percent==100' >/dev/null
}
check_current
gcloud artifacts repositories describe cloud-run-source-deploy --location="$region" --project="$project" >/dev/null
cd services/commerce
cp Dockerfile.live Dockerfile
curl --fail --silent --show-error https://refirely2026.firebaseapp.com/__/firebase/init.json | jq -e 'select(.projectId=="refirely2026" and (.apiKey|type=="string" and length>20))|{apiKey}' >pilot-config.json
docker build -t refirely-check .
docker run --rm --network none --entrypoint node refirely-check --check live.mjs
new=$(gcloud run deploy "$service" --source . --no-traffic --format='value(status.latestCreatedRevisionName)' "${flags[@]}")
[[ "$new" =~ ^commerce-live-api-[a-z0-9-]+$ && "$new" != "$EXPECTED_REVISION" ]]
check_current
gcloud run revisions describe "$new" "${flags[@]}" --format=json | jq -e '.status.conditions[]|select(.type=="Ready" and .status=="True")' >/dev/null
gcloud run services update-traffic "$service" --to-revisions="$new=100" "${flags[@]}"
if ! (curl -fsS "$api/health" | jq -e '.checkout==true' >/dev/null && curl -fsS -H 'Origin: https://refirely.com' "$api/api/catalog" | jq -e '[.products[].countryId]|contains(["albania","brazil"])' >/dev/null); then
  gcloud run services update-traffic "$service" --to-revisions="$EXPECTED_REVISION=100" "${flags[@]}"
  exit 1
fi
