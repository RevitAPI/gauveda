#!/usr/bin/env bash
# Issue a Let's Encrypt certificate for the store domain and switch nginx to HTTPS.
# Idempotent. Usage (as root):  bash enable-https.sh <deploy-dir> [email]
#
# Prerequisites: DNS A record for the domain (and www CNAME) points to this server and
# TCP 80/443 are open in the cloud firewall.
set -euo pipefail

DEPLOY_DIR="${1:?usage: enable-https.sh <deploy-dir> [email]}"
EMAIL="${2:-}"
DOMAIN=gauvedaenterprises.com
WEBROOT=/var/www/letsencrypt

log() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }

log "Installing certbot"
rpm -q certbot >/dev/null 2>&1 || dnf -y -q install certbot

log "Preparing ACME webroot (served by the HTTP bootstrap config)"
install -d -m 755 "$WEBROOT"
restorecon -R "$WEBROOT" 2>/dev/null || true
if [ ! -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
  install -m 644 "$DEPLOY_DIR/nginx/gauveda.conf" /etc/nginx/conf.d/gauveda.conf
  install -m 644 "$DEPLOY_DIR/nginx/gauveda-proxy.inc" /etc/nginx/conf.d/gauveda-proxy.inc
  nginx -t && systemctl reload nginx
fi

log "Requesting certificate for $DOMAIN and www.$DOMAIN"
if [ -n "$EMAIL" ]; then contact=(--email "$EMAIL"); else contact=(--register-unsafely-without-email); fi
certbot certonly --webroot -w "$WEBROOT" \
  -d "$DOMAIN" -d "www.$DOMAIN" \
  --agree-tos --non-interactive --keep-until-expiring "${contact[@]}"

log "Reload nginx automatically after each renewal"
install -d /etc/letsencrypt/renewal-hooks/deploy
cat > /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh <<'EOF'
#!/bin/sh
systemctl reload nginx
EOF
chmod 755 /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
systemctl enable --now certbot-renew.timer

log "Switching nginx to HTTPS"
install -m 644 "$DEPLOY_DIR/nginx/gauveda-tls.inc" /etc/nginx/conf.d/gauveda-tls.inc
install -m 644 "$DEPLOY_DIR/nginx/gauveda-https.conf" /etc/nginx/conf.d/gauveda.conf
nginx -t
systemctl reload nginx

log "HTTPS enabled for https://$DOMAIN"
