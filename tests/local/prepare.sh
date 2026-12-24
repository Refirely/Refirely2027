#!/usr/bin/env bash
# Run from repo root. The disposable copy contains no live Firebase settings.
set -eu
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cp -R src public scripts index.html package.json tsconfig.json vite.config.ts firestore.rules "$work/"
cp tests/local/{firebase.json,demo.json,security.mjs,baseline.mjs,offline.cjs,session.py,admin.mjs} "$work/"
mkdir -p "$work/tests/local"
cp tests/local/session.tsx "$work/tests/local/"
cp tests/local/provider.ts "$work/tests/local/"
cp tests/local/{compatibility.py,recovery.rules} "$work/"
cp tests/local/demo.json "$work/firebase-applet-config.json"
ln -s "$PWD/node_modules" "$work/node_modules"
cd "$work"
unset FIRESTORE_EMULATOR_HOST FIREBASE_AUTH_EMULATOR_HOST
unset GOOGLE_APPLICATION_CREDENTIALS FIREBASE_TOKEN GOOGLE_MAPS_PLATFORM_KEY GOOGLE_MAPS_API_KEY VITE_GOOGLE_MAPS_API_KEY
export CI=true
case "${1:-}" in
  compatibility)
    node admin.mjs
    sed -i "/match \/databases\//r recovery.rules" firestore.rules
    firebase emulators:exec --only auth,firestore --project demo-refirely "python -u compatibility.py" ;;
  session)
    echo '<div id="root"></div><script type="module" src="/tests/local/session.tsx"></script>' > index.html
    firebase emulators:exec --only auth,firestore --project demo-refirely 'python session.py' ;;
  security)
    node admin.mjs
    firebase emulators:exec --only auth,firestore --project demo-refirely 'node --require ./offline.cjs --import tsx security.mjs' ;;
  build)
    export NODE_OPTIONS="--require=$work/offline.cjs"
    npm run build
    node --import tsx baseline.mjs ;;
  *) echo 'Choose build, compatibility, session or security'; exit 1 ;;
esac
