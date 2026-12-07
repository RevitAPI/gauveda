# Deployment — Production Server

Gauveda runs on an Oracle Cloud VM (Oracle Linux 9) behind nginx, with the database on Aiven
(managed PostgreSQL).

```
Browser ──► nginx :443 TLS (gzip, rate limits, static caching) ──► Next.js :3000 (systemd, gauveda user)
                                                                   │
                                          Aiven PostgreSQL ◄────────┘   uploads: /var/lib/gauveda/uploads
```

| Item            | Location / value                                    |
| --------------- | --------------------------------------------------- |
| Server          | `opc@80.225.237.184` (SSH key only)                 |
| App user        | `gauveda` (no login shell)                          |
| Releases        | `/opt/gauveda/releases/<timestamp>` — last 3 kept   |
| Active release  | `/opt/gauveda/current` → symlink                    |
| Environment     | `/etc/gauveda/gauveda.env` (root:gauveda, mode 640) |
| Uploaded images | `/var/lib/gauveda/uploads` (survives deploys)       |
| Service         | `systemctl status gauveda`                          |
| App logs        | `journalctl -u gauveda -f`                          |
| nginx logs      | `/var/log/nginx/access.log`, `error.log`            |
| Health check    | `GET /api/health` → `{"status":"ok","db":"ok"}`     |

## What the server provides

- **Node.js 22 LTS** running the Next.js standalone server as an unprivileged, sandboxed systemd
  service (auto-restart, read-only filesystem except uploads).
- **nginx** reverse proxy: gzip, 1-year caching of hashed assets, 6 MB upload cap, rate limiting of
  login form submissions, slow-client timeouts, server version hidden.
- **Firewall** (firewalld): only SSH, HTTP and HTTPS open. **SELinux** enforcing.
- **SSH**: key-only, root login disabled, **fail2ban** bans brute-force attempts.
- **Automatic security updates** (dnf-automatic), journald capped at 500 MB, 3 GB swap.

Set up by [`deploy/scripts/provision.sh`](../deploy/scripts/provision.sh) (idempotent — safe to re-run).

## Deploying a new version

From your machine (Git Bash on Windows):

```bash
DEPLOY_HOST=opc@80.225.237.184 DEPLOY_KEY="/c/Users/<you>/Downloads/ssh-key-2026-10-03.key" \
  ./scripts/deploy.sh
```

This uploads the source, then on the server ([`release.sh`](../deploy/scripts/release.sh)):

1. `npm ci` and a production build in a new release folder
2. `prisma migrate deploy` (database migrations)
3. switches `current` to the new release and restarts the service
4. checks `/api/health`; **automatically rolls back** to the previous release if it fails

A deploy takes several minutes on the 1 GB VM; the old version keeps serving until the switch.

### Manual rollback

```bash
ssh opc@80.225.237.184
ls -1t /opt/gauveda/releases            # pick the previous release
sudo ln -sfn /opt/gauveda/releases/<id> /opt/gauveda/current && sudo systemctl restart gauveda
```

## Changing settings / secrets

```bash
sudo nano /etc/gauveda/gauveda.env
sudo systemctl restart gauveda
```

`NEXT_PUBLIC_SITE_URL` is baked in at build time — redeploy after changing it.

## Domain & HTTPS

**https://gauvedaenterprises.com** — DNS at GoDaddy: `A @ → 80.225.237.184`, `CNAME www → @`.

- Certificate: Let's Encrypt for `gauvedaenterprises.com` + `www`, issued by
  [`enable-https.sh`](../deploy/scripts/enable-https.sh) (webroot `/var/www/letsencrypt`).
- Renewal: automatic (`certbot-renew.timer`); nginx reloads after each renewal.
  Check with `sudo certbot renew --dry-run`.
- nginx ([`gauveda-https.conf`](../deploy/nginx/gauveda-https.conf)): TLS 1.2/1.3, HTTP/2, HSTS;
  `http://`, `www.` and the bare IP all redirect (301) to `https://gauvedaenterprises.com`.
- App env: `NEXT_PUBLIC_SITE_URL=https://gauvedaenterprises.com`, `COOKIE_SECURE=true`.

To move to a different domain: update the DNS, replace `gauvedaenterprises.com` in
`deploy/nginx/gauveda-https.conf`, `gauveda-tls.inc` and `enable-https.sh`, run
`enable-https.sh`, update `NEXT_PUBLIC_SITE_URL` and redeploy.

## Oracle Cloud network

Besides the VM firewall, the OCI **Security List / NSG** of the VM's subnet must allow inbound
TCP 80 and 443 from `0.0.0.0/0` (Console → Networking → Virtual Cloud Networks → subnet →
Security List → Add Ingress Rules).

## Backups

- **Database**: Aiven takes automatic daily backups (check retention for your plan).
- **Uploaded images**: back up `/var/lib/gauveda/uploads`, or move uploads to object storage
  (OCI Object Storage / S3 / Cloudinary) — see `src/server/storage.ts`.
