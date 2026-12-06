# Milestone 3 — Consumer Applications & API Entitlements

- `GET /api/consumer-apps` — list tenant consumer applications.
- `POST /api/consumer-apps` — register a consumer application with unique slug, accountable owner contact and environment.
- `PATCH /api/consumer-apps/:id/status` — owner/admin can suspend or reactivate an application.
- `POST /api/apis/:id/access-requests` — attach optional `consumerAppId` to the access request. Consumer app must be active and belong to the authenticated tenant.
- `PATCH /api/access-requests/:id/decision` — owner/admin/API owner decision. Approving a request with a consumer app creates an API subscription entitlement with the requested scopes, default monthly quota 100,000 and burst metadata 600/minute.
- `GET /api/subscriptions?apiId=:id&status=active` and `GET /api/consumer-apps/:id/subscriptions` — browse tenant entitlements.
- `PATCH /api/subscriptions/:id/status` — active → suspended/revoked; suspended → active/revoked; revoked is terminal. API owners may manage subscriptions only for APIs they own.
- All changes are tenant-scoped and audit logged. No API keys are issued, no downstream provisioning is triggered and quotas are metadata only; there is no live gateway or rate-limit enforcement.
