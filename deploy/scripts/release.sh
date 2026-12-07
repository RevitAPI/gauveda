#!/usr/bin/env bash
# Build and activate a release on the server (run as root by scripts/deploy.sh).
#   1. unpack source into /opt/gauveda/releases/<timestamp>
#   2. npm ci + production build as the app user
#   3. apply database migrations
#   4. atomically switch /opt/gauveda/current, restart, health-check
#   5. roll back to the previous release if the health check fails; keep the last 3 releases
set -euo pipefail

ARCHIVE="${1:?usage: release.sh <source.tgz>}"
APP_USER=gauveda
APP_HOME=/opt/gauveda
ENV_FILE=/etc/gauveda/gauveda.env
RELEASE="$APP_HOME/releases/$(date +%Y%m%d%H%M%S)"
HEALTH_URL=http://127.0.0.1:3000/api/health

log() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
as_app() {
  sudo -u "$APP_USER" -H env HOME="$APP_HOME" HUSKY=0 npm_config_cache="$APP_HOME/.npm" \
    bash -c "set -euo pipefail; set -a; . '$ENV_FILE'; set +a; cd '$RELEASE'; $1"
}

[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE"; exit 1; }

log "Unpacking into $RELEASE"
install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$RELEASE"
tar -xzf "$ARCHIVE" -C "$RELEASE"
chown -R "$APP_USER:$APP_USER" "$RELEASE"

log "Installing dependencies"
# Build tools (TypeScript, Tailwind, Prisma CLI, dotenv) are devDependencies; NODE_ENV=production
# would skip them. The runtime uses the standalone bundle, so they are never loaded in production.
as_app "npm ci --include=dev --no-audit --no-fund --loglevel=error"

log "Building (this takes a few minutes on a small VM)"
as_app "NODE_OPTIONS=--max-old-space-size=1536 npm run build"
as_app "cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/"

log "Applying database migrations"
as_app "npx prisma migrate deploy"

PREVIOUS="$(readlink -f "$APP_HOME/current" 2>/dev/null || true)"

log "Activating release"
ln -sfn "$RELEASE" "$APP_HOME/current.new"
mv -T "$APP_HOME/current.new" "$APP_HOME/current"
systemctl restart gauveda

log "Health check"
ok=0
for _ in $(seq 1 30); do
  if curl -fsS --max-time 5 "$HEALTH_URL" >/dev/null 2>&1; then ok=1; break; fi
  sleep 2
done

if [ "$ok" -ne 1 ]; then
  echo "Health check FAILED"
  journalctl -u gauveda -n 40 --no-pager || true
  if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
    log "Rolling back to $PREVIOUS"
    ln -sfn "$PREVIOUS" "$APP_HOME/current.new"
    mv -T "$APP_HOME/current.new" "$APP_HOME/current"
    systemctl restart gauveda
  fi
  exit 1
fi
curl -fsS "$HEALTH_URL"; echo

log "Pruning old releases (keeping 3)"
ls -1dt "$APP_HOME"/releases/*/ | tail -n +4 | xargs -r rm -rf
rm -f "$ARCHIVE"

log "Release $(basename "$RELEASE") is live"
