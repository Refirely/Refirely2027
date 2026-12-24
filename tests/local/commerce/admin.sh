#!/usr/bin/env bash
set +x
set -eu
cd "$(dirname "$0")"
read -rs -p 'Temporary demo password (16–128 characters, no spaces): ' password
printf '\n'
printf '%s' "$password" | node admin.mjs
