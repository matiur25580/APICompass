# Security test matrix

This matrix distinguishes automated checks currently present in the repository from security properties that still require deeper integration coverage. A passing unauthenticated smoke test is not proof of cross-tenant isolation or full RBAC correctness.

## Existing automated evidence

| Area | Current evidence | What it proves |
|---|---|---|
| HTTP liveness | Supertest checks `GET /api/health/live` | The app responds with the expected liveness contract |
| Authentication boundary | Missing bearer token tested across protected route groups | Requests without an access token are rejected with 401 |
| Token parsing | Malformed bearer token test | Invalid signature/format does not pass authentication |
| Error contract | Unknown route test | Stable 404 envelope is returned |
| Domain policy | Dedicated reliability and subscription-policy unit tests | Deterministic score/trend and lifecycle helper behavior |
| Type/build | CI runs typecheck and build | Static compilation and build pipeline succeed |
| Dependency audit | CI runs `npm audit --omit=dev --audit-level=high` | Production dependency audit meets configured threshold |

## Route-level unauthenticated regression coverage

The app test suite exercises the missing-token boundary for:
- `/api/auth/me`, `/api/dashboard`
- `/api/apis`, `/api/apis/:id/versions`
- `/api/access-requests`, `/api/change-notices`
- `/api/consumer-apps`, `/api/consumer-apps/:id/subscriptions`
- `/api/subscriptions`
- `/api/insights/portfolio`, `/api/apis/:id/insights`, `/api/apis/:id/reliability`
- `/api/audit`

These checks validate the authentication middleware boundary before route handlers execute. They do not exercise successful authenticated workflows.

## Prioritized gaps

### P0 — before handling sensitive production tenants
- Add database-backed integration tests proving user A cannot read, update, decide, or infer user B's API, version, access request, consumer application, subscription, usage snapshot, lifecycle review, change notice or audit data.
- Build an explicit role/permission matrix for every read and write route, including API-owner assignment constraints; test both allowed and denied cases.
- Test refresh-token rotation under concurrent reuse, revoked/expired sessions, membership suspension, and token invalidation after role changes.
- Test ownership and related-ID validation against cross-tenant identifiers for every nested resource route.
- Test subscription creation idempotency and terminal/expired lifecycle transitions under concurrent requests.

### P1 — operational and workflow assurance
- Add authenticated end-to-end tests for registration/login/refresh/logout, catalog CRUD, version transitions, access decision and linked entitlement creation.
- Verify request validation, pagination bounds, search filters, malformed IDs, duplicate slugs/versions and database uniqueness conflicts.
- Test audit event completeness and ensure sensitive credentials, password hashes and refresh tokens never appear in audit metadata or logs.
- Add abuse controls for registration/login/refresh, payload limits and regex search inputs; consider bounded query timeouts and rate limiting.
- Test readiness behavior against disconnected MongoDB and graceful shutdown/recovery.

### P2 — governance and resilience
- Add property-based tests for reliability calculations and trend edge cases (zero requests, errors exceeding requests, adjacent periods and missing snapshots).
- Add retention/export controls and tamper-resistance expectations for audit records.
- Add backup/restore, disaster-recovery and dependency update exercises.
- Add SSO/MFA and secure cookie/CSRF coverage when those capabilities are implemented.

## Security interpretation

The current suite is a useful baseline, not a certification. Do not describe the application as penetration-tested, SOC 2 compliant, fully tenant-isolation verified, gateway-enforced, or production-hardened based only on these tests. Close the P0 items with authenticated, database-backed integration tests before making those claims.
