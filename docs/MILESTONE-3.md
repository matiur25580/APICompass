# Milestone 3 — Consumer applications and API entitlements

## Capabilities
- Tenant-scoped consumer application registry with unique workspace slug, owner contact, description and environment (sandbox, staging, production).
- Access requests can be linked to an active consumer application in the same organization.
- Approval of a linked request creates one API subscription entitlement with a snapshot of requested scopes, monthly quota metadata (100,000 by default) and burst metadata (600/minute by default).
- Subscription inventory can be filtered by status/API and listed by consumer application.
- Authorized owners/admins and the assigned API owner can suspend, resume or revoke subscriptions subject to explicit lifecycle transitions. Revoked is terminal.
- Expired active subscriptions are surfaced as expired and cannot be reactivated.
- Audit events cover application registration/status changes, access decisions and subscription lifecycle changes.

## API
- `GET/POST /api/consumer-apps`
- `PATCH /api/consumer-apps/:id/status`
- `GET /api/subscriptions?status=active&apiId=<id>`
- `GET /api/consumer-apps/:id/subscriptions`
- `PATCH /api/subscriptions/:id/status`
- `POST /api/apis/:id/access-requests` accepts optional `consumerAppId`.
- `PATCH /api/access-requests/:id/decision` creates an entitlement when an approved request is linked to a consumer app.

## Lifecycle
- active → suspended or revoked
- suspended → active or revoked
- revoked → no further transitions
- An active subscription past its optional expiry timestamp has effective status expired and cannot be reactivated.

## Security and boundaries
Every consumer application, API, access request and subscription query is scoped to the authenticated organization. Related IDs are checked against that organization. API-owner actions are restricted to the API assigned to that user. Monthly quota and burst values are governance metadata only: APICompass does not issue API keys, provision downstream credentials, proxy API traffic or enforce runtime rate limits. Requests without a linked consumer application remain governance decisions and do not create subscription records.
