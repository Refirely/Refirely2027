#!/usr/bin/env bash
set +x
set -eu
cd "$(dirname "$0")"
umask 077
state="${XDG_STATE_HOME:-$HOME/.local/state}/refirely-demo-2b"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
if [[ "${1:-test}" == razorpay-test ]]; then
  if [[ -t 0 && -z "${RAZORPAY_TEST_KEY_ID:-}" && -z "${RAZORPAY_TEST_KEY_SECRET:-}" ]]; then
    read -rs -p 'Razorpay TEST key ID (hidden): ' RAZORPAY_TEST_KEY_ID
    printf '\n'
    read -rs -p 'Razorpay TEST key secret (hidden): ' RAZORPAY_TEST_KEY_SECRET
    printf '\n'
  fi
  if [[ ! "${RAZORPAY_TEST_KEY_ID:-}" =~ ^rzp_test_[[:alnum:]]+$ || -z "${RAZORPAY_TEST_KEY_SECRET:-}" ]]; then
    echo 'A Razorpay Test Mode key pair is required.' >&2
    exit 1
  fi
  # Private pipe to the backend. Keep values out of arguments and disk files.
  mkfifo "$work/test-config.json"
  (
    export RAZORPAY_TEST_KEY_ID RAZORPAY_TEST_KEY_SECRET
    exec node --input-type=module -e '
      const {RAZORPAY_TEST_KEY_ID,RAZORPAY_TEST_KEY_SECRET,RAZORPAY_TEST_WEBHOOK_SECRET} = process.env;
      process.stdout.write(JSON.stringify({RAZORPAY_TEST_KEY_ID,RAZORPAY_TEST_KEY_SECRET,RAZORPAY_TEST_WEBHOOK_SECRET}));
    ' > "$work/test-config.json"
  ) &
  writer=$!
  trap 'jobs -pr | grep -qx "$writer" && kill "$writer" || true; rm -rf "$work"' EXIT
fi
unset RAZORPAY_TEST_KEY_ID RAZORPAY_TEST_KEY_SECRET RAZORPAY_TEST_WEBHOOK_SECRET
node --import tsx export-catalogue.mjs "$work/private-catalogue.json"
cp *.mjs *.py "$work/"
ln -s "$PWD/../../../node_modules" "$work/node_modules"
cd "$work"
echo '{"emulators":{"auth":{"host":"127.0.0.1","port":9099},"ui":{"enabled":false}}}' > firebase.json
export CI=true GCLOUD_PROJECT=demo-refirely
unset RF_DEMO_DB RF_TEST_STATE
opts=()
case "${1:-test}" in
  test)
    # Only alter the disposable test copy. Keep interactive sessions isolated.
    sed -i 's/5186/5187/g;s/9099/9198/g' server.mjs fixture.mjs check.py checkout.py firebase.json
    node --test *.test.mjs; task="python check.py && python checkout.py" ;;
  razorpay-test)
    state="$state-razorpay"
    mkdir -p "$state"
    if [[ -d "$state/auth" ]]; then
      opts+=("--import=$state/auth")
    elif [[ -f "$state/razorpay-test.sqlite" ]]; then
      echo "Missing Test Mode identities." >&2
      exit 1
    fi
    opts+=("--export-on-exit=$state/auth")
    export RF_TEST_STATE="$state"
    task="node server.mjs --razorpay-test" ;;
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
