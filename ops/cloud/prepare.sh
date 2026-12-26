set -euo pipefail
req=ops/cloud/request.json
[[ $(jq -r .target "$req") == "$TARGET" ]]
case $TARGET in
hosting)
 npm install --legacy-peer-deps --ignore-scripts
 npm run build
 test -s dist/index.html
 test -s dist/compare-brand.png
 test -s dist/fonts/NotoSerif-Bold.ttf
 test -s dist/guide-art/cartagena.png
 python3 ops/cloud/public-check.py
 npm install --prefix "$RUNNER_TEMP/firebase" --ignore-scripts firebase-tools@14.27.0
 ;;
editions)
 id=$(jq -er .country "$req")
 [[ $id =~ ^(portugal|spain|thailand)$ ]]
 sudo apt-get update -qq
 sudo apt-get install -y fonts-open-sans fonts-noto-core
 python3 -m pip install reportlab==4.4.9 pymupdf==1.26.6 uharfbuzz==0.57.0
 npm install --legacy-peer-deps --ignore-scripts
 export ROOT="$RUNNER_TEMP/books"
 mkdir -p "$ROOT"
 if [[ $id == portugal ]];then src=portugal-source; generator=portugal-atlas;else src=atlas-source;generator=atlas-review;fi
 node_modules/.bin/tsx tools/$src.ts "$id" >"$ROOT/data.json"
 python3 tools/$generator.py "$ROOT/data.json" public/compare-brand.png "$ROOT/${id^}-Master.pdf"
 python3 tools/check-atlas.py "$ROOT/${id^}-Master.pdf"
 ;;
backend)
 jq -er '.image | test("^asia-south1-docker[.]pkg[.]dev/refirely2026/commerce-live/commerce-live-api@sha256:[a-f0-9]{64}$")' "$req"
 ;;
*) exit 1;;
esac
