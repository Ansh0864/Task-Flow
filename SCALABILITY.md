# Scalability Notes — TaskFlow API

## Current Architecture

```
Client (React) → Nginx → Express API → PostgreSQL
```

Single-instance, suitable for development and moderate production load.

---

## Scaling Strategies

### 1. Horizontal Scaling (stateless API)

JWTs are self-contained — no server-side session. Multiple API instances can run behind a load balancer without shared state.

```
                    ┌─ API instance 1 ─┐
Client → LB (Nginx) ├─ API instance 2 ─┼─► PostgreSQL (primary)
                    └─ API instance 3 ─┘
```

Use **PM2 cluster mode** immediately (zero config):
```bash
pm2 start src/server.js -i max   # one worker per CPU core
```

Use **Kubernetes** for cloud deployments with auto-scaling HPA.

---

### 2. Database Scaling

| Stage | Strategy |
|-------|----------|
| Now | pg.Pool (max 20 connections per instance) |
| ~10k users | Add read replica; direct all GETs there |
| ~100k users | pgBouncer for connection pooling at DB level |
| ~1M+ tasks | Partition `tasks` table by `user_id` hash range |

Index strategy already in place:
- `idx_tasks_user_id` — fast per-user queries
- `idx_tasks_status` — fast status filtering
- `idx_users_email` — fast login lookup

---

### 3. Caching with Redis

Add Redis to eliminate repetitive DB reads:

```js
// Cache authenticated user profile (avoids DB hit on every request)
const cacheKey = `user:${id}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

const user = await UserModel.findById(id);
await redis.setex(cacheKey, 60, JSON.stringify(user)); // TTL 60s
```

Invalidate on: password change, role update, deactivation.

For task lists: cache per-user with TTL 30s; invalidate on any write.

---

### 4. Microservices Path

The modular folder structure maps directly to independent services:

```
auth-service    → /api/v1/auth  (JWT issuance, refresh, logout)
task-service    → /api/v1/tasks (CRUD, owned by user_id)
user-service    → /api/v1/users (admin management)
```

Add an **API Gateway** (Kong / AWS API GW) to handle:
- Routing by path prefix
- Rate limiting at the edge
- JWT verification (offloaded from each service)

Inter-service communication: REST for sync calls, a message broker
(RabbitMQ / Kafka) for async events (e.g., "user deactivated" triggers
task cleanup).

---

### 5. Observability

| Concern | Tool |
|---------|------|
| Structured logs | Winston → ship to Datadog / CloudWatch |
| Metrics | Prometheus + Grafana (req/s, p95 latency, error rate) |
| Tracing | OpenTelemetry → Jaeger (trace slow DB queries) |
| Uptime | UptimeRobot / Healthchecks.io polling `/health` |

---

### 6. Security at Scale

- Rotate `JWT_SECRET` with zero-downtime via dual-secret validation window
- Move refresh tokens to Redis (faster revocation, no DB roundtrip)
- Add CSRF protection when using cookies instead of localStorage
- Use AWS Secrets Manager / Vault for secret rotation in production
