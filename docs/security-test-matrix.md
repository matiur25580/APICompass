# Security test matrix

This matrix separates automated evidence from properties that still need broader integration testing. Missing-token smoke tests are not proof of cross-tenant isolation or full RBAC correctness.

## Current automated evidence

| Area | Automated evidence | Remaining gap |
|---|---|---|
| HTTP authentication | Missing-token route matrix; malformed bearer token rejection; database-backed login and membership checks | Expired/tampered token boundaries and multi-workspace selection |
| Tenant isolation | Two-tenant MongoDB suite covers API catalog/detail, versions, access requests, consumer applications, subscriptions, lifecycle reviews, change notices, usage insights, reliability and audit | Expand to all update/decision paths and additional nested-resource combinations |
| Related-resource validation | Foreign API and consumer application references are rejected; a version from another tenant cannot be attached to a lifecycle review | Exercise every cross-tenant identifier relationship and race conditions |
| Unique resource constraints | MongoDB unique indexes enforce tenant-scoped API/consumer slugs, API versions, usage periods and one subscription per access request; duplicate-key errors return a stable 409 `RESOURCE_CONFLICT` response | Add contention tests for simultaneous creation and transactional workflow recovery |
| Role authorization | Viewer can read catalog/portfolio insights but cannot create APIs or consumer applications or read audit history | Full owner/admin/api_owner/developer/viewer route matrix and API-owner assignment boundaries |
| Membership lifecycle | Suspension invalidates an already-issued access token | Role changes and membership removal |
| Refresh sessions | Concurrent refresh allows one rotation; replay and logout-revoked tokens fail | Expiry boundary and malformed refresh-token cases |
| Subscription lifecycle | Existing unit tests cover helper transitions and terminal revoked state | Database-backed concurrent decision/idempotency and expiry transitions |
| Reliability intelligence | Unit tests cover unmeasured periods, bands and adjacent-period trends; tenant integration checks portfolio/reliability isolation | Zero/edge-case property tests and large portfolio behavior |
| Operational middleware | Helmet, explicit CORS, 1 MB JSON limit and structured request logging are configured | HTTP header/CORS/body-limit/log-redaction tests and readiness failure tests |

## Unauthenticated route regression coverage

- Identity, dashboard and API catalog/detail/version routes
- Access requests, change notices and audit history
- Consumer applications and subscriptions
- Portfolio insights and per-API insights/reliability

These checks assert 401 before protected handlers execute. The MongoDB integration suite exercises selected workflows with valid credentials.

## Prioritized follow-up

### P0 — tenant and authorization boundaries
1. Complete the route/role matrix for owner, admin, api_owner, developer and viewer.
2. Test every foreign-tenant identifier relationship, including API owner assignment, versions, access decisions, subscriptions, lifecycle reviews, notices and usage records.
3. Verify role changes and membership removal invalidate existing access tokens.

### P1 — workflow integrity
1. Add concurrency/idempotency tests for access-request decisions and subscription creation.
2. Verify audit actor/tenant attribution and ensure credentials, password hashes and refresh tokens never enter audit metadata or logs.
3. Test duplicate slug/version conflicts and registration rollback behavior.
4. Add malformed IDs, pagination boundaries, readiness/disconnect and graceful-shutdown tests.

### P2 — resilience and governance
1. Add property-based reliability calculations for zero requests, error/request constraints and missing snapshots.
2. Add retention/export controls and audit tamper-resistance expectations.
3. Exercise backup/restore and dependency update processes.
4. Add SSO/MFA and secure cookie/CSRF tests if those capabilities are implemented.

## CI validation

The workflow provisions MongoDB 8 and runs:

```sh
npm run typecheck
npm test
npm audit --omit=dev --audit-level=high
npm run build
```

Do not describe the platform as penetration-tested, compliant or fully production-hardened based only on this suite.
