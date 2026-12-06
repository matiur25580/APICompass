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
