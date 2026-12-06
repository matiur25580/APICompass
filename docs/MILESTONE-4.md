# Milestone 4 — API Reliability & Lifecycle Intelligence

- `GET /api/insights/portfolio?windowDays=90` — portfolio summary plus per-API reliability bands, latest usage period, adjacent-period trends, overdue lifecycle reviews and upcoming version dates.
- `GET /api/apis/:id/reliability` — one API's last 12 imported usage snapshots, version lifecycle records and review schedule.
- Error rate = errors / requests. Reliability score = 100 − error-rate percentage, clamped to 0–100. Bands: healthy (99+), watch (95–98), degraded (85–94), critical (<85); no request volume is unmeasured.
- Trend output includes request-volume percentage change and error-rate change in percentage points.
- All usage records are manually imported aggregate snapshots. No live traffic collection, uptime probes, API gateway or contractual SLA guarantee is included.
