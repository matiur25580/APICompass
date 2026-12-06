# APICompass architecture — Milestone 1

## Workspaces
- `apps/web`: React, TypeScript and Vite developer workspace.
- `apps/api`: Express, TypeScript and Mongoose API.
- `docs`: architecture and delivery notes.

## Baseline
- Environment configuration is validated before API startup.
- MongoDB connection and graceful shutdown are explicit.
- Helmet, explicit CORS, bounded JSON parsing and redacted Pino logging are enabled.
- Liveness and readiness endpoints are distinct.
- API errors use a stable response envelope.
- CI checks type safety, tests, production dependency vulnerabilities and builds.
- Docker Compose runs MongoDB, API and static web workspaces.

## Product boundaries
The foundation does not yet contain API catalog records, credentials, API proxying, access approvals, lifecycle reviews or change notices. Those are Milestone 2 domain capabilities. APICompass coordinates API discovery and governance; it is not an API gateway.


## Milestone 2 domain
- **ApiService:** tenant-scoped API catalog record with slug, domain, protocol, base URL, visibility, lifecycle and accountable team.
- **ApiVersion:** SemVer version record, specification reference, release notes, breaking-change flag and lifecycle dates.
- **AccessRequest:** consumer reason, requested scopes, pending/approved/rejected decision and decision metadata.
- **LifecycleReview:** scheduled review with retain/deprecate/retire/revise outcome.
- **ChangeNotice:** dated consumer/internal communication for announcements, breaking changes, deprecations, sunsets and maintenance.
- **UsageSnapshot:** aggregate request/error counts for a bounded period; no live traffic collection.
- **AuditEvent:** append-only application event records for catalog, request, review and snapshot actions.

Every domain query is constrained by the authenticated organization ID. Related API/version IDs are checked within the same tenant before writes. Unique compound indexes protect API slugs and version numbers within an API.

## Milestone 3 — consumer entitlements
- **ConsumerApplication:** tenant-scoped consuming system identity, owner contact and environment.
- **ApiSubscription:** approved API-to-consumer entitlement, granted scopes, quota/burst metadata and active/suspended/revoked lifecycle.
- Approving an access request creates a subscription only when a tenant-owned active consumer application was attached. Existing access requests without an application remain decision records without entitlement.
- Quotas are policy metadata only; no credentials are minted and no gateway/runtime enforcement is provided.

## Milestone 4 — reliability intelligence
The portfolio insight endpoints aggregate the latest imported usage snapshot per API and combine it with lifecycle-review and version deprecation/sunset metadata. Reliability bands are deterministic indicators derived from error rate; trend deltas compare adjacent imported periods. The product does not collect live traffic, probe service availability or calculate contractual SLA uptime.
