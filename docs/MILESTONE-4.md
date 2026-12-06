# Milestone 4 — API governance intelligence

## Capabilities
- Tenant-scoped portfolio view for up to 200 recently updated APIs.
- Aggregate overdue scheduled lifecycle reviews, sunset versions, imported usage totals, pending access requests and active subscriptions.
- Deterministic per-API governance score, risk band and explicit penalty breakdown.
- Portfolio summary includes average governance score, overdue reviews, sunset versions, pending access, active subscriptions and imported request/error totals.
- Responsive React dashboard surfaces lowest-scoring APIs first and displays whether usage evidence is available.

## Scoring methodology
Every API starts at 100. Apply:
- 15 points per overdue scheduled review, capped at 30.
- 15 points for a deprecated API; 25 for a retired API.
- 10 points per sunset version, capped at 20.
- Imported usage error rate of at least 5%: 10 points; at least 10%: 20 points.

The final score is clamped to 0–100. Bands are healthy (85–100), attention (65–84), at risk (40–64) and critical (0–39). Missing usage snapshots are explicitly marked unavailable and do not incur an error penalty. The score is a prioritization heuristic, not a service-level objective or automated reliability finding.

## API
- `GET /api/governance/overview`

The endpoint derives organization scope from the authenticated principal, returns up to 200 APIs and reports whether the result is capped. Aggregate counts are computed only from records in the same organization.

## Limitations
Usage snapshots are manually imported aggregates, not live telemetry. This view does not probe endpoints, inspect logs, test API security, verify uptime or predict incidents. Lifecycle and review signals depend on the completeness of records maintained by workspace members.
