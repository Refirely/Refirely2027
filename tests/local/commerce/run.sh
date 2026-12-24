#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp *.mjs *.py "$work/"
ln -s "$PWD/../../../node_modules" "$work/node_modules"
cd "$work"
echo '{"emulators":{"auth":{"host":"127.0.0.1","port":9099},"ui":{"enabled":false}}}' > firebase.json
export CI=true GCLOUD_PROJECT=demo-refirely
case "${1:-test}" in
  test) node --test ledger.test.mjs; task="python check.py" ;;
  demo) task="node server.mjs" ;;
  *) exit 2 ;;
esac
firebase emulators:exec --only auth --project demo-refirely "$task"
