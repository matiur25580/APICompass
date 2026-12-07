# APICompass

Enterprise API lifecycle and developer enablement workspace.

APICompass gives engineering teams a shared place to discover APIs, identify accountable owners, understand versions and lifecycle state, coordinate consumer access, schedule lifecycle reviews and communicate changes.

## Technology
- React, TypeScript and Vite
- Node.js, Express and TypeScript
- MongoDB and Mongoose
- Zod validation, Pino structured logging, Helmet and explicit CORS
- Scrypt password hashing, signed short-lived access tokens and rotating opaque refresh sessions
- Vitest and Supertest
- Docker Compose and GitHub Actions

## Getting started
1. Copy `.env.example` to `.env`; configure a random `JWT_SECRET` of at least 32 characters for production.
2. Start MongoDB locally or run `docker compose up --build`.
3. Install dependencies with `npm install`.
4. Run `npm run dev` to start the API and web workspaces.

API liveness: `GET /api/health/live`; readiness: `GET /api/health/ready`.

## API and security references
- [Implemented API reference](docs/API.md)
- [Security test matrix and prioritized coverage gaps](docs/security-test-matrix.md)

## Milestones
- **Milestone 1 — Engineering foundation:** monorepo, validated configuration, secure API baseline, frontend shell, tests, Docker and CI.
- **Milestone 2 — API catalog and lifecycle:** tenant-scoped catalog, API owners, semantic version records, access requests and decisions, lifecycle reviews, change notices, aggregate usage snapshots and audit history.\n- **Milestone 3 — Consumer applications and entitlements:** registered consumer systems, approval-linked API subscriptions, scope snapshots, quota metadata and controlled subscription lifecycle.

## Security and boundaries
- Tenant identity is derived from the authenticated membership, never trusted from request bodies.
- Roles are owner, admin, API owner, developer and viewer.
- API access approvals linked to a registered consumer application create a governance entitlement with scope and quota metadata; they do not issue credentials or provision downstream systems.
- Usage metrics are aggregate snapshots imported by authorized users; the platform does not instrument or proxy live API traffic.\n- Subscription quota and burst values are descriptive governance metadata; they are not enforced by a gateway or runtime traffic limiter.
- API specification URLs are references; the platform does not execute imported API specifications or scan live services.
- The frontend stores session tokens in sessionStorage. A production deployment should use Secure, HttpOnly, SameSite refresh cookies and CSRF protections.

## Milestone 3 — consumer applications and API entitlements

- Register tenant-scoped consumer applications with accountable owner, email and environment.
- Attach consumer applications to API access requests; an approval creates an API subscription entitlement with granted scopes and documented default quota metadata.
- Manage subscription lifecycle (active, suspended, revoked) with API-owner authorization and audit events.
- Browse app-to-API subscription relationships and entitlement metadata.
- Entitlements do not issue credentials, provision downstream systems, proxy API calls or enforce runtime quotas.

## Milestone 4 — API reliability and lifecycle intelligence

- Portfolio view of latest imported request/error aggregates, per-API error rates and deterministic reliability bands.
- Compare the latest imported usage period with the previous period for request-volume and error-rate movement.
- Highlight overdue lifecycle reviews and upcoming version deprecation/sunset dates.
- Provide per-API usage history and version lifecycle detail.
- Scores and recommendations use imported aggregate records only; no live telemetry, uptime probing or SLA guarantees are claimed.


---

## Enterprise project guide

### Product positioning
Engineering teams discover APIs, assign accountable owners, manage versions, coordinate consumer access, plan lifecycle reviews and communicate changes.

### Capability map
- API lifecycle command center
- API catalog and discovery
- Ownership and stewardship
- Version lifecycle register
- Consumer access requests
- Approval and entitlement review
- Consumer application inventory
- API subscription workspace
- Change notice planning
- Lifecycle review calendar
- Imported reliability intelligence
- Governance audit explorer

### Architecture and engineering approach
Build on the existing React, TypeScript, Express and MongoDB/Mongoose foundation. Keep domain rules and authorization in the API, validate untrusted input at boundaries, and preserve tenant scope and auditable workflow decisions where implemented.

### Security and operational guidance
- Keep production secrets outside source control; use managed secret injection and HTTPS.
- Apply least privilege, bounded pagination, validated lifecycle transitions and server-side authorization.
- Treat the frontend as a user-experience layer, not a security boundary.
- The feature and integration boundaries documented in the milestone notes remain authoritative.

### Quality gates
Run the repository's documented typecheck, test, lint/format and build commands before release. Verify CI against the exact commit being reviewed.

### Industry-aligned roadmap candidates
Potential future investments include SSO/MFA, lifecycle-based provisioning, event-driven integrations with retry/idempotency contracts, stronger observability and service objectives, accessibility verification, retention controls, recovery exercises and threat-model review. These are candidates, not claims of delivered functionality.

## Illustrative dashboard gallery
The 12 dashboard concepts below are arranged in a **single vertical column**. All records, counts and chart values are fictional sample data. These are illustrative mockups, not captured product screenshots, live metrics or proof that every pictured workflow is implemented.

![APICompass — 12 illustrative dashboard concepts](docs/assets/dashboard-gallery.svg)

1. **API lifecycle command center** — A concept view showing the workflow context, operational signals and review priorities for api lifecycle command center.
2. **API catalog and discovery** — A concept view showing the workflow context, operational signals and review priorities for api catalog and discovery.
3. **Ownership and stewardship** — A concept view showing the workflow context, operational signals and review priorities for ownership and stewardship.
4. **Version lifecycle register** — A concept view showing the workflow context, operational signals and review priorities for version lifecycle register.
5. **Consumer access requests** — A concept view showing the workflow context, operational signals and review priorities for consumer access requests.
6. **Approval and entitlement review** — A concept view showing the workflow context, operational signals and review priorities for approval and entitlement review.
7. **Consumer application inventory** — A concept view showing the workflow context, operational signals and review priorities for consumer application inventory.
8. **API subscription workspace** — A concept view showing the workflow context, operational signals and review priorities for api subscription workspace.
9. **Change notice planning** — A concept view showing the workflow context, operational signals and review priorities for change notice planning.
10. **Lifecycle review calendar** — A concept view showing the workflow context, operational signals and review priorities for lifecycle review calendar.
11. **Imported reliability intelligence** — A concept view showing the workflow context, operational signals and review priorities for imported reliability intelligence.
12. **Governance audit explorer** — A concept view showing the workflow context, operational signals and review priorities for governance audit explorer.
