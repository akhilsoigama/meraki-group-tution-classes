# Standalone Monitoring Stack (Prometheus + Grafana + Node Exporter)

This monitoring stack runs independently from the root `docker-compose.yml` so monitoring upgrades or restarts never interrupt the live coaching application.

## Resource Budget (2-vCPU / 8GB RAM Ubuntu VPS)

| Service | RAM Limit | CPU Limit | Exposed Port |
| --- | --- | --- | --- |
| Prometheus | `512M` | `0.50` | `127.0.0.1:9090` (localhost only) |
| Grafana | `512M` | `0.50` | `3001` (`http://<VPS_IP>:3001`) |
| Node Exporter | `128M` | `0.20` | Internal (`monitoring_net` only) |

---

## 1. Sync `METRICS_SECRET` Before Starting

1. Set a strong random secret in `backend/.env`:
   ```bash
   openssl rand -hex 32
   ```
   ```env
   METRICS_SECRET=<YOUR_GENERATED_SECRET>
   ```
2. Put the exact same token in `monitoring/prometheus.yml` under `authorization.credentials`.
3. Verify `backend/.env` is not running alongside the root Docker `backend` container on port `4000` (if using PM2 on bare-metal Ubuntu, stop the Docker `backend` container first).

---

## 2. Build & Start Backend with PM2 Cluster (`instances: 2`)

From the repository root:

```bash
pnpm --filter coaching-backend build
mkdir -p backend/logs
pm2 start backend/ecosystem.config.cjs --env production
pm2 save
```

Useful PM2 commands:

```bash
pm2 status
pm2 logs coaching-backend --lines 50
pm2 reload backend/ecosystem.config.cjs --env production
```

---

## 3. Start the Monitoring Stack

From `monitoring/`:

```bash
cd monitoring
docker compose -f docker-compose.monitoring.yml up -d
```

Optional custom Grafana credentials (recommended on public VPS):

```bash
GRAFANA_ADMIN_USER=merakiadmin GRAFANA_ADMIN_PASSWORD='StrongPasswordHere!' docker compose -f docker-compose.monitoring.yml up -d
```

Stop or check logs:

```bash
docker compose -f docker-compose.monitoring.yml ps
docker compose -f docker-compose.monitoring.yml logs -f prometheus grafana
docker compose -f docker-compose.monitoring.yml down
```

---

## 4. Access & Default Credentials

- **Grafana UI:** `http://<VPS_IP>:3001` (or `http://localhost:3001` via SSH tunnel)
  - **Default Username:** `admin`
  - **Default Password:** `MerakiAdmin@2026` (override via `GRAFANA_ADMIN_PASSWORD` and change on first login)
  - **Pre-loaded Dashboard:** `Meraki Server -> Meraki Backend & Ubuntu VPS Overview`
- **Prometheus UI (localhost-bound for security):** `http://127.0.0.1:9090/targets`
  - Open via SSH tunnel from your laptop:
    ```bash
    ssh -L 9090:127.0.0.1:9090 user@<VPS_IP>
    ```
  - Verify `coaching-backend-pm2` and `node-exporter` show state `UP`.

---

## 5. Quick Endpoint Verification

```bash
curl -i -H "Authorization: Bearer <YOUR_METRICS_SECRET>" http://127.0.0.1:4000/metrics
```
