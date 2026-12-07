import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
import { escapeSearchTerm } from "./api-compass.js";

describe("APICompass HTTP security boundary", () => {
  it("serves liveness without authentication", async () => {
    const response = await request(createApp()).get("/api/health/live");
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: "ok", service: "apicompass-api" });
  });

  it.each([
    ["/api/auth/me", "identity"],
    ["/api/dashboard", "dashboard"],
    ["/api/apis", "API catalog"],
    ["/api/apis/000000000000000000000001/versions", "API versions"],
    ["/api/access-requests", "access requests"],
    ["/api/change-notices", "change notices"],
    ["/api/consumer-apps", "consumer applications"],
    ["/api/consumer-apps/000000000000000000000001/subscriptions", "consumer subscriptions"],
    ["/api/subscriptions", "subscription inventory"],
    ["/api/insights/portfolio", "portfolio intelligence"],
    ["/api/apis/000000000000000000000001/insights", "API insights"],
    ["/api/apis/000000000000000000000001/reliability", "API reliability"],
    ["/api/audit", "audit history"],
  ])("rejects unauthenticated access to %s (%s)", async (path) => {
    const response = await request(createApp()).get(path);
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects malformed bearer tokens", async () => {
    const response = await request(createApp())
      .get("/api/apis")
      .set("Authorization", "Bearer not-a-valid-token");
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHORIZED");
  });

  it("returns a stable 404 contract", async () => {
    const response = await request(createApp()).get("/unknown");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});


describe("API catalog search safety", () => {
  it("treats search input as literal text instead of a regular expression", () => {
    expect(escapeSearchTerm("billing.v2+(beta)")).toBe("billing\\.v2\\+\\(beta\\)");
    expect(escapeSearchTerm(".*")).toBe("\\.\\*");
  });
});
