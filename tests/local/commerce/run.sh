#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
umask 077
state="${XDG_STATE_HOME:-$HOME/.local/state}/refirely-demo-2b"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp *.mjs *.py "$work/"
ln -s "$PWD/../../../node_modules" "$work/node_modules"
cd "$work"
echo '{"emulators":{"auth":{"host":"127.0.0.1","port":9099},"ui":{"enabled":false}}}' > firebase.json
export CI=true GCLOUD_PROJECT=demo-refirely
unset RF_DEMO_DB
opts=()
case "${1:-test}" in
  test) node --test *.test.mjs; task="python check.py" ;;
  demo)
    mkdir -p "$state"
    [[ "$state" = /* ]] || exit 2
    if [[ -d "$state/auth" ]]; then
      opts+=("--import=$state/auth")
    elif [[ -f "$state/orders.sqlite" ]]; then
      echo "Missing demo identities. Use a fresh state directory." >&2
      exit 1
    fi
    opts+=("--export-on-exit=$state/auth")
    export RF_DEMO_DB="$state/orders.sqlite"
    task="node server.mjs" ;;
  *) exit 2 ;;
esac
firebase emulators:exec --only auth --project demo-refirely "${opts[@]}" "$task"
