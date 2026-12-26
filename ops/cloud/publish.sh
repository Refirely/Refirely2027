set -euo pipefail
req=ops/cloud/request.json
[[ $(jq -er .target "$req") == "$TARGET" ]]
case $TARGET in
hosting)
 python3 ops/cloud/public-check.py
 "$RUNNER_TEMP/firebase/node_modules/.bin/firebase" deploy --only hosting --project refirely2026 --non-interactive
 ;;
editions)
 id=$(jq -er .country "$req")
 [[ $id =~ ^(portugal|spain|thailand)$ ]]
 for kind in Master Preview Contents; do
  file="$RUNNER_TEMP/books/${id^}-$kind.pdf"
  sub=${kind,,}; if [[ $sub == master ]];then sub=none;fi
  digest=$(sha256sum "$file" | cut -d' ' -f1)
  # A media upload needs no list or read rights. Never overwrite.
  object="editions/$id/v1.0/$sub/$digest.pdf"
  curl --fail --silent --show-error -o /dev/null -X POST \
   -H "Authorization: Bearer $(gcloud auth print-access-token)" -H 'Content-Type: application/pdf' \
   --data-binary "@$file" "https://storage.googleapis.com/upload/storage/v1/b/refirely2026-private-dossiers/o?uploadType=media&ifGenerationMatch=0&name=$object"
  echo "Staged $object"
 done;;
backend)
 image=$(jq -er .image "$req")
 [[ $image =~ ^asia-south1-docker\.pkg\.dev/refirely2026/commerce-live/commerce-live-api@sha256:[a-f0-9]{64}$ ]]
 gcloud run services update commerce-live-api --project=refirely2026 --region=asia-south1 --image="$image" --no-traffic --quiet
 ;;
*) exit 1;;
esac
