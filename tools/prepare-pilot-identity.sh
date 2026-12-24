#!/usr/bin/env bash
# Operator only. Never executed by CI. Intentionally stops if names are occupied.
set -euo pipefail
[[ ${1:-} == --prepare-private-pilot ]] || exit 2
project=refirely2026
region=asia-south1
pool=refirely-pilot
account=commerce-pilot-deployer
identity="$account@$project.iam.gserviceaccount.com"
cloud(){ gcloud --quiet --project="$project" "$@"; }
number=$(cloud projects describe "$project" --format='value(projectNumber)')
[[ $number =~ ^[0-9]+$ ]]
condition="assertion.repository_owner_id == '345673068' && assertion.repository_id == '1493963818' && assertion.ref == 'refs/heads/staging/commerce-test' && assertion.workflow_ref == 'Refirely/Refirely2027/.github/workflows/commerce-pilot.yml@refs/heads/staging/commerce-test' && assertion.environment == 'commerce-pilot' && assertion.event_name in ['push','workflow_dispatch']"
cloud iam workload-identity-pools create "$pool" --location=global
cloud iam workload-identity-pools providers create-oidc github \
  --location=global --workload-identity-pool="$pool" \
  --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' \
  --attribute-condition="$condition"
cloud iam service-accounts create "$account" --display-name="Private pilot deployment"
cloud artifacts repositories create commerce-pilot --location="$region" --repository-format=docker
cloud artifacts repositories add-iam-policy-binding commerce-pilot --location="$region" \
  --member="serviceAccount:$identity" --role=roles/artifactregistry.writer >/dev/null
provider="projects/$number/locations/global/workloadIdentityPools/$pool"
cloud iam service-accounts add-iam-policy-binding "$identity" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/$provider/attribute.repository_id/1493963818" >/dev/null
echo "PILOT_PROVIDER=$provider/providers/github"
