#!/usr/bin/env bash
# Review by default. Run once from the owner's authenticated session.
set -euo pipefail
project=refirely2026
number=795180907285
repo=Refirely/Refirely2027
pool=refirely-releases
bucket=refirely2026-private-dossiers
region=asia-south1
branch=release/keyless
mode=${1:---plan}
[[ $mode == --apply || $mode == --plan ]] || exit 2
gc(){ gcloud --project="$project" --quiet "$@"; }
change(){ if [[ $mode == --apply ]]; then gc "$@"; else printf '%q ' "$@"; echo; fi; }
if [[ $mode == --apply ]]; then
 [[ $(gc projects describe "$project" --format='value(projectNumber)') == "$number" ]]
 [[ $(gh api repos/$repo --jq '[.id,.owner.id]|@csv') == 1493963818,345673068 ]]
 [[ $(gh api repos/$repo/branches/release%2Fkeyless --jq .protected) == true ]]
 [[ $(gc storage buckets describe gs://$bucket --format='value(public_access_prevention)') == enforced ]]
 [[ $(gc run services describe commerce-live-api --region="$region" --format='value(spec.template.spec.serviceAccountName)') == commerce-live-api@$project.iam.gserviceaccount.com ]]
 gc artifacts repositories describe commerce-live --location="$region" >/dev/null
 # New dedicated pool. Never trust an existing unrelated provider.
 if gc iam workload-identity-pools describe "$pool" --location=global >/dev/null 2>&1; then echo "Pool exists. Inspect before resuming."; exit 1; fi
fi
change services enable iamcredentials.googleapis.com sts.googleapis.com iam.googleapis.com
change iam workload-identity-pools create "$pool" --location=global
for kind in hosting editions backend; do
 sa=rf-$kind-release@$project.iam.gserviceaccount.com
 member=serviceAccount:$sa
 ref=refs/heads/$branch
 condition="assertion.repository_id=='1493963818' && assertion.repository_owner_id=='345673068' && assertion.ref=='$ref' && assertion.event_name=='push' && assertion.workflow_ref=='$repo/.github/workflows/keyless.yml@$ref' && assertion.sub=='repo:$repo:environment:rf-$kind'"
 change iam workload-identity-pools providers create-oidc "$kind" --location=global --workload-identity-pool="$pool" --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping="google.subject=assertion.sub,attribute.target='$kind'" --attribute-condition="$condition"
 change iam service-accounts create rf-$kind-release --display-name="ReFIREly $kind releases"
 change iam service-accounts add-iam-policy-binding "$sa" --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/attribute.target/$kind"
 case $kind in
 hosting)
  for role in firebasehosting.admin serviceusage.serviceUsageConsumer;do
   change projects add-iam-policy-binding "$project" --member="$member" --role=roles/$role --condition=None
  done;;
 editions)
  change storage buckets add-iam-policy-binding gs://$bucket --member="$member" --role=roles/storage.objectCreator --condition="expression=resource.name.startsWith('projects/_/buckets/$bucket/objects/editions/'),title=CreatePrivateEditions";;
 backend)
  change run services add-iam-policy-binding commerce-live-api --region="$region" --member="$member" --role=roles/run.developer
  change iam service-accounts add-iam-policy-binding commerce-live-api@$project.iam.gserviceaccount.com --member="$member" --role=roles/iam.serviceAccountUser
  change artifacts repositories add-iam-policy-binding commerce-live --location="$region" --member="$member" --role=roles/artifactregistry.reader;;
 esac
done
