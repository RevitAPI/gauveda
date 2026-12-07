#!/usr/bin/env bash
# One-time (idempotent) server setup for Oracle Linux 9 / RHEL 9.
# Usage (as root, from the uploaded deploy/ directory):  bash provision.sh /path/to/deploy
set -euo pipefail

DEPLOY_DIR="${1:?usage: provision.sh <deploy-dir>}"
APP_USER=gauveda
APP_HOME=/opt/gauveda
DATA_DIR=/var/lib/gauveda
CONF_DIR=/etc/gauveda

log() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }

log "Swap first — package installs and builds need more than 1 GB RAM"
if ! swapon --show=NAME --noheadings | grep -q '^/swapfile$'; then
  fallocate -l 3G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap defaults 0 0' >> /etc/fstab
fi
cat > /etc/sysctl.d/99-gauveda.conf <<'EOF'
vm.swappiness = 10
net.core.somaxconn = 1024
EOF
sysctl -q --system

log "Disable unneeded services (rpcbind, PCP loggers)"
for unit in rpcbind.socket rpcbind.service pmlogger.service pmcd.service pmie.service; do
  systemctl disable --now "$unit" >/dev/null 2>&1 || true
done

log "Packages: Node.js 22 LTS, nginx, fail2ban, automatic security updates"
dnf -y -q module reset nodejs
dnf -y -q module enable nodejs:22
# On EL9 npm is packaged separately from nodejs
dnf -y -q install nodejs npm nginx dnf-automatic tar policycoreutils-python-utils
node --version
npm --version

# fail2ban comes from Oracle's EPEL repo, which is installed but disabled by default
dnf -y -q install oracle-epel-release-el9
dnf config-manager --set-enabled ol9_developer_EPEL 2>/dev/null   || sed -i '/^\[ol9_developer_EPEL\]/,/^\[/ s/^enabled=0/enabled=1/' /etc/yum.repos.d/oracle-epel-ol9.repo
if dnf -y -q install fail2ban; then HAVE_FAIL2BAN=1; else HAVE_FAIL2BAN=0; echo "WARNING: fail2ban unavailable — skipping"; fi

log "App user and directories"
id -u "$APP_USER" >/dev/null 2>&1 || useradd --system --home-dir "$APP_HOME" --shell /sbin/nologin "$APP_USER"
install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$APP_HOME" "$APP_HOME/releases"
install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$DATA_DIR" "$DATA_DIR/uploads"
install -d -o root -g "$APP_USER" -m 750 "$CONF_DIR"

log "systemd service"
install -m 644 "$DEPLOY_DIR/systemd/gauveda.service" /etc/systemd/system/gauveda.service
systemctl daemon-reload
systemctl enable gauveda.service >/dev/null

log "nginx"
install -m 644 "$DEPLOY_DIR/nginx/nginx.conf" /etc/nginx/nginx.conf
install -d -m 755 /var/www/letsencrypt
if [ -f /etc/letsencrypt/live/gauvedaenterprises.com/fullchain.pem ]; then
  # Certificate already issued (deploy/scripts/enable-https.sh): keep serving HTTPS
  install -m 644 "$DEPLOY_DIR/nginx/gauveda-tls.inc" /etc/nginx/conf.d/gauveda-tls.inc
  install -m 644 "$DEPLOY_DIR/nginx/gauveda-https.conf" /etc/nginx/conf.d/gauveda.conf
else
  install -m 644 "$DEPLOY_DIR/nginx/gauveda.conf" /etc/nginx/conf.d/gauveda.conf
fi
install -m 644 "$DEPLOY_DIR/nginx/gauveda-proxy.inc" /etc/nginx/conf.d/gauveda-proxy.inc
rm -f /etc/nginx/conf.d/default.conf
# SELinux: allow nginx to proxy to the local Node.js port
setsebool -P httpd_can_network_connect 1
nginx -t
systemctl enable --now nginx
systemctl reload nginx

log "Firewall: allow HTTP/HTTPS"
systemctl enable --now firewalld
firewall-cmd -q --permanent --add-service=http
firewall-cmd -q --permanent --add-service=https
firewall-cmd -q --reload
firewall-cmd --list-services

log "SSH hardening + fail2ban"
cat > /etc/ssh/sshd_config.d/90-gauveda.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
MaxAuthTries 4
EOF
sshd -t && systemctl reload sshd
if [ "$HAVE_FAIL2BAN" = 1 ]; then
cat > /etc/fail2ban/jail.d/gauveda.local <<'EOF'
[DEFAULT]
bantime = 1h
findtime = 10m
maxretry = 5
backend = systemd

[sshd]
enabled = true

[nginx-limit-req]
enabled = true
logpath = /var/log/nginx/error.log
backend = auto
EOF
systemctl enable --now fail2ban
systemctl restart fail2ban
fi

log "Automatic security updates"
sed -i 's/^upgrade_type.*/upgrade_type = security/; s/^apply_updates.*/apply_updates = yes/' /etc/dnf/automatic.conf
systemctl enable --now dnf-automatic.timer

log "Log retention"
mkdir -p /etc/systemd/journald.conf.d
cat > /etc/systemd/journald.conf.d/90-gauveda.conf <<'EOF'
[Journal]
SystemMaxUse=500M
EOF
systemctl restart systemd-journald

log "Provisioning complete"
