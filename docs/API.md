# API reference

Base path: `/api`. All routes below are implemented by the Express API at this revision. Unless marked **Public**, a valid bearer access token is required.

## Conventions

- Send `Authorization: Bearer <accessToken>` to protected routes.
- JSON validation failures return `400 VALIDATION_ERROR`; unauthenticated requests return `401 UNAUTHORIZED`; insufficient roles return `403 FORBIDDEN`; missing resources use domain-specific 404 codes; unknown routes return `404 NOT_FOUND`.
- Tenant scope is derived from the active membership embedded in the verified access token. Organization identifiers supplied by clients are not used to select a tenant.
- List endpoints return an `items` collection; the API catalog list includes `page`, `limit`, `total` and `pages`.
- Roles: `owner`, `admin`, `api_owner`, `developer`, `viewer`. Write permissions are route-specific and noted below.

## Health and identity

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health/live` | Public | Process liveness |
| GET | `/health/ready` | Public | Database readiness; returns 503 when disconnected |
| POST | `/auth/register` | Public | Register user, organization and owner membership |
| POST | `/auth/login` | Public | Authenticate and issue access/refresh tokens |
| POST | `/auth/refresh` | Public | Rotate a one-time refresh session |
| POST | `/auth/logout` | Public | Revoke the supplied refresh session |
| GET | `/auth/me` | Authenticated | Current user, organization and role |
| GET | `/dashboard` | Authenticated | Workspace-level catalog and workflow counts |

Access tokens are short-lived signed bearer tokens. Refresh tokens are opaque random values; only their SHA-256 digests are stored and refresh rotates/revokes the previous session. Logout is idempotent for an absent or invalid refresh token.

## API catalog and versions

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/apis?page=&limit=&search=&lifecycle=&protocol=` | Authenticated | Search and filter tenant catalog (limit capped at 100) |
| POST | `/apis` | owner, admin, api_owner | Create API service |
| GET | `/apis/:id` | Authenticated | API detail, versions, pending requests, reviews and notices |
| PATCH | `/apis/:id` | owner, admin, api_owner | Update description, visibility, lifecycle or ownership |
| GET | `/apis/:id/versions` | Authenticated | List versions for API |
| POST | `/apis/:id/versions` | owner, admin, api_owner | Add semantic version and specification reference |
| PATCH | `/apis/:apiId/versions/:versionId` | owner, admin, api_owner | Update version lifecycle and deprecation/sunset dates |

API service fields include name, tenant-unique slug, domain, protocol, base URL, visibility, lifecycle and accountable team. Version records include semantic version, specification URL, release notes, breaking-change flag and lifecycle dates. Setting a version to current automatically deprecates the previously current version for that API.

## Consumer access and entitlements

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/access-requests?status=` | Authenticated | List workspace access requests |
| POST | `/apis/:id/access-requests` | Authenticated | Request API access with reason, scopes and optional consumer application |
| PATCH | `/access-requests/:id/decision` | owner, admin, api_owner | Approve or reject a request |
| GET | `/consumer-apps` | Authenticated | List registered consumer applications |
| POST | `/consumer-apps` | owner, admin, developer | Register consumer application |
| PATCH | `/consumer-apps/:id/status` | owner, admin | Activate or suspend consumer application |
| GET | `/subscriptions?status=&apiId=` | Authenticated | List subscription entitlements |
| GET | `/consumer-apps/:id/subscriptions` | Authenticated | List subscriptions for consumer app |
| PATCH | `/subscriptions/:id/status` | owner, admin, api_owner | Activate, suspend or revoke subscription |

An approved request creates a subscription only when it references an active consumer application in the same organization. Subscription records snapshot granted scopes and monthly quota/burst metadata. Lifecycle transitions are active → suspended/revoked and suspended → active/revoked; revoked is terminal. Expired active subscriptions are reported as expired and cannot be reactivated.

**Boundary:** subscriptions are governance entitlements only. The platform does not mint API credentials, provision downstream systems, proxy traffic or enforce runtime quotas/rate limits.

## Lifecycle governance, change notices and usage

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/apis/:id/lifecycle-reviews` | owner, admin, api_owner | Schedule lifecycle review |
| PATCH | `/lifecycle-reviews/:id/complete` | owner, admin, api_owner | Complete review with retain/deprecate/retire/revise outcome |
| POST | `/apis/:id/change-notices` | owner, admin, api_owner | Create announcement, breaking, deprecation, sunset or maintenance notice |
| GET | `/change-notices` | Authenticated | List notices published by current time |
| POST | `/apis/:id/usage-snapshots` | owner, admin, api_owner | Import bounded aggregate request/error counts |
| GET | `/apis/:id/insights` | Authenticated | Read API-level usage and lifecycle insight |
| GET | `/insights/portfolio?windowDays=` | Authenticated | Portfolio reliability and lifecycle overview; window capped at 365 days |
| GET | `/apis/:id/reliability` | Authenticated | API reliability history and lifecycle records |

Usage snapshots are imported aggregate data, not live instrumentation. Reliability bands and trend comparisons are deterministic calculations over imported records; they are not uptime probes, SLA measurements or service guarantees.

## Audit

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/audit?page=` | owner, admin | Paginated tenant audit history |

Audit events are application-generated records for supported catalog, access, entitlement, consumer application and lifecycle actions. They should not be interpreted as a complete infrastructure or external-system audit trail.

## Security and integration boundaries

- Protected domain routes run behind bearer-token verification and active-membership/role checks.
- Domain queries carry the authenticated organization ID; related API, version, consumer application and subscription identifiers are checked in tenant context.
- Zod schemas reject unexpected request-body keys on the documented write operations.
- CORS is configured from the server's `WEB_ORIGIN`; Helmet and bounded JSON parsing are enabled.
- Specification URLs are references only: imported documents are not executed and live services are not scanned.
- The current web client stores session tokens in sessionStorage. Production hardening should move refresh credentials to Secure, HttpOnly, SameSite cookies and add CSRF protection.
- This reference describes implemented route behavior at the documented revision; it does not claim SSO/MFA, gateway enforcement, live telemetry collection or external provisioning.
