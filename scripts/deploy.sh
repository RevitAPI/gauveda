#!/usr/bin/env bash
# Deploy the current working tree to the production server.
#
#   DEPLOY_HOST=opc@80.225.237.184 DEPLOY_KEY=~/.ssh/gauveda.key ./scripts/deploy.sh
#
# Packs the source (no node_modules/.next/.env), uploads it, and runs deploy/scripts/release.sh
# on the server as a detached systemd job (so a dropped SSH connection can't interrupt a
# deploy), then follows its log until it finishes.
set -euo pipefail

HOST="${DEPLOY_HOST:?Set DEPLOY_HOST, e.g. opc@80.225.237.184}"
KEY="${DEPLOY_KEY:?Set DEPLOY_KEY to the SSH private key path}"
SSH_OPTS=(-i "$KEY" -o BatchMode=yes -o ConnectTimeout=60 -o ServerAliveInterval=30)
LOG=/var/log/gauveda-release.log

cd "$(dirname "$0")/.."
ARCHIVE="$(mktemp -d)/gauveda-src.tgz"

echo "==> Packing source"
tar --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./storage \
    --exclude=./.env --exclude=./.env.local --exclude='./.env.*.local' \
    -czf "$ARCHIVE" .

echo "==> Uploading"
scp "${SSH_OPTS[@]}" "$ARCHIVE" deploy/scripts/release.sh "$HOST:/tmp/"
rm -f "$ARCHIVE"

echo "==> Starting release on the server"
ssh "${SSH_OPTS[@]}" "$HOST" "sudo systemctl reset-failed gauveda-release 2>/dev/null; \
  sudo systemd-run --unit=gauveda-release --collect \
  bash -c 'bash /tmp/release.sh /tmp/gauveda-src.tgz > $LOG 2>&1; echo RELEASE_EXIT=\$? >> $LOG'"

echo "==> Following $LOG (Ctrl+C stops watching; the release keeps running)"
shown=0
while true; do
  sleep 15
  out="$(ssh "${SSH_OPTS[@]}" "$HOST" "sudo cat $LOG 2>/dev/null" || true)"
  total="$(printf '%s\n' "$out" | wc -l)"
  if [ "$total" -gt "$shown" ]; then
    printf '%s\n' "$out" | tail -n "+$((shown + 1))"
    shown="$total"
  fi
  if printf '%s' "$out" | grep -q 'RELEASE_EXIT='; then
    printf '%s' "$out" | grep -q 'RELEASE_EXIT=0' && { echo "==> Deploy succeeded"; exit 0; }
    echo "==> Deploy FAILED"; exit 1
  fi
done
