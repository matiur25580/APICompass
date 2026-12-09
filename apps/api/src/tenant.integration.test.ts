import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "./app.js";

const mongoUri = process.env.MONGODB_URI;
const integration = mongoUri ? describe : describe.skip;
const password = "Integration-Test-Password-42!";

integration("APICompass tenant and session integration", () => {
  const app = createApp();

  beforeAll(async () => {
    await mongoose.connect(mongoUri!);
  });

  beforeEach(async () => {
    await mongoose.connection.dropDatabase();
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).createIndexes()));
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  async function register(label: string) {
    const response = await request(app).post("/api/auth/register").send({
      name: `Test ${label}`,
      email: `${label.toLowerCase()}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password,
      organizationName: `Workspace ${label}`,
    });
    expect(response.status).toBe(201);
    return response.body as {
      user: { id: string; email: string };
      organization: { id: string };
      accessToken: string;
      refreshToken: string;
    };
  }

  async function createApi(token: string, name: string, slug: string) {
    const created = await request(app)
      .post("/api/apis")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name,
        slug,
        domain: "platform",
        protocol: "REST",
        baseUrl: `https://${slug}.example.test`,
        ownerTeam: "Platform Engineering",
      });
    expect(created.status).toBe(201);

    const activated = await request(app)
      .patch(`/api/apis/${created.body._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ lifecycle: "active" });
    expect(activated.status).toBe(200);
    return created.body as { _id: string; name: string };
  }

  async function createConsumerApp(token: string, slug: string) {
    const response = await request(app)
      .post("/api/consumer-apps")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: `Consumer ${slug}`,
        slug,
        ownerName: "Integration Owner",
        ownerEmail: `${slug}@example.test`,
        environment: "staging",
      });
    expect(response.status).toBe(201);
    return response.body as { _id: string; name: string };
  }

  it("isolates API catalog, versions, access, subscriptions, reviews, notices, usage and audit data", async () => {
    const tenantA = await register("TenantA");
    const tenantB = await register("TenantB");
    const apiA = await createApi(tenantA.accessToken, "Tenant A API", "tenant-a-api");
    const apiB = await createApi(tenantB.accessToken, "Tenant B API", "tenant-b-api");
    const appA = await createConsumerApp(tenantA.accessToken, "tenant-a-consumer");
    const appB = await createConsumerApp(tenantB.accessToken, "tenant-b-consumer");

    const versionA = await request(app)
      .post(`/api/apis/${apiA._id}/versions`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({ version: "1.0.0", specUrl: "https://docs.example.test/tenant-a/openapi.json" });
    expect(versionA.status).toBe(201);

    const accessA = await request(app)
      .post(`/api/apis/${apiA._id}/access-requests`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({ reason: "Integration test requires access to this API", requestedScopes: ["read:records"], consumerAppId: appA._id });
    expect(accessA.status).toBe(201);

    const decisionA = await request(app)
      .patch(`/api/access-requests/${accessA.body._id}/decision`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({ decision: "approved", decisionNote: "Approved for integration testing" });
    expect(decisionA.status).toBe(200);
    expect(decisionA.body.subscription).toBeTruthy();
    const subscriptionAId = decisionA.body.subscription._id;

    const reviewA = await request(app)
      .post(`/api/apis/${apiA._id}/lifecycle-reviews`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({ dueAt: new Date(Date.now() + 7 * 86400000).toISOString(), notes: "Quarterly lifecycle review" });
    expect(reviewA.status).toBe(201);

    const noticeA = await request(app)
      .post(`/api/apis/${apiA._id}/change-notices`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({ title: "Tenant A API maintenance", body: "Scheduled maintenance notice for consumers.", changeType: "maintenance" });
    expect(noticeA.status).toBe(201);

    const usageA = await request(app)
      .post(`/api/apis/${apiA._id}/usage-snapshots`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({
        periodStart: new Date(Date.now() - 2 * 86400000).toISOString(),
        periodEnd: new Date(Date.now() - 86400000).toISOString(),
        requestCount: 1000,
        errorCount: 5,
      });
    expect(usageA.status).toBe(201);

    const apisForB = await request(app)
      .get("/api/apis")
      .set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(apisForB.status).toBe(200);
    expect(apisForB.body.items.map((item: { _id: string }) => item._id)).toEqual([apiB._id]);

    for (const path of [
      `/api/apis/${apiA._id}`,
      `/api/apis/${apiA._id}/versions`,
      `/api/apis/${apiA._id}/insights`,
      `/api/apis/${apiA._id}/reliability`,
      `/api/consumer-apps/${appA._id}/subscriptions`,
    ]) {
      const response = await request(app).get(path).set("Authorization", `Bearer ${tenantB.accessToken}`);
      expect(response.status, path).toBe(404);
    }

    const foreignVersion = await request(app)
      .post(`/api/apis/${apiB._id}/lifecycle-reviews`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ versionId: versionA.body._id, dueAt: new Date(Date.now() + 86400000).toISOString() });
    expect(foreignVersion.status).toBe(400);
    expect(foreignVersion.body.error.code).toBe("INVALID_VERSION");

    const foreignApiRequest = await request(app)
      .post(`/api/apis/${apiA._id}/access-requests`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ reason: "Cross-tenant access request attempt", consumerAppId: appB._id });
    expect(foreignApiRequest.status).toBe(404);
    expect(foreignApiRequest.body.error.code).toBe("API_NOT_AVAILABLE");

    const foreignAppRequest = await request(app)
      .post(`/api/apis/${apiB._id}/access-requests`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ reason: "Foreign consumer application attempt", consumerAppId: appA._id });
    expect(foreignAppRequest.status).toBe(404);
    expect(foreignAppRequest.body.error.code).toBe("CONSUMER_APP_NOT_FOUND");

    const foreignReview = await request(app)
      .patch(`/api/lifecycle-reviews/${reviewA.body._id}/complete`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ outcome: "retain" });
    expect(foreignReview.status).toBe(404);
    expect(foreignReview.body.error.code).toBe("REVIEW_NOT_SCHEDULED");

    const foreignSubscription = await request(app)
      .patch(`/api/subscriptions/${subscriptionAId}/status`)
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send({ status: "revoked" });
    expect(foreignSubscription.status).toBe(404);
    expect(foreignSubscription.body.error.code).toBe("SUBSCRIPTION_NOT_FOUND");

    const requestsForB = await request(app).get("/api/access-requests").set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(requestsForB.body.items).toHaveLength(0);
    const subscriptionsForB = await request(app).get("/api/subscriptions").set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(subscriptionsForB.body.items).toHaveLength(0);
    const noticesForB = await request(app).get("/api/change-notices").set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(noticesForB.body.items).toHaveLength(0);
    const portfolioForB = await request(app).get("/api/insights/portfolio").set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(portfolioForB.status).toBe(200);
    expect(portfolioForB.body.items.map((item: { apiId: string }) => item.apiId)).toEqual([apiB._id]);

    const auditForB = await request(app).get("/api/audit").set("Authorization", `Bearer ${tenantB.accessToken}`);
    expect(auditForB.status).toBe(200);
    expect(auditForB.body.items.length).toBeGreaterThan(0);
    expect(auditForB.body.items.every((item: { organizationId: string }) =>
      item.organizationId === tenantB.organization.id,
    )).toBe(true);
  });

  it("returns a stable 409 for duplicate tenant-scoped slugs, versions and usage periods", async () => {
    const tenantA = await register("UniqueA");
    const tenantB = await register("UniqueB");

    const apiA = await createApi(tenantA.accessToken, "Primary API", "shared-api-slug");
    const apiB = await createApi(tenantB.accessToken, "Other tenant API", "shared-api-slug");
    expect(apiA._id).not.toBe(apiB._id);

    const duplicateApi = await request(app)
      .post("/api/apis")
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({
        name: "Duplicate API",
        slug: "shared-api-slug",
        domain: "platform",
        protocol: "REST",
        baseUrl: "https://duplicate.example.test",
        ownerTeam: "Platform Engineering",
      });
    expect(duplicateApi.status).toBe(409);
    expect(duplicateApi.body.error.code).toBe("RESOURCE_CONFLICT");

    const consumerPayload = {
      name: "Shared Consumer",
      slug: "shared-consumer-slug",
      ownerName: "Integration Owner",
      ownerEmail: "owner@example.test",
      environment: "staging",
    };
    const firstConsumer = await request(app)
      .post("/api/consumer-apps")
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send(consumerPayload);
    expect(firstConsumer.status).toBe(201);

    const sameSlugOtherTenant = await request(app)
      .post("/api/consumer-apps")
      .set("Authorization", `Bearer ${tenantB.accessToken}`)
      .send(consumerPayload);
    expect(sameSlugOtherTenant.status).toBe(201);

    const duplicateConsumer = await request(app)
      .post("/api/consumer-apps")
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({ ...consumerPayload, name: "Duplicate Consumer" });
    expect(duplicateConsumer.status).toBe(409);
    expect(duplicateConsumer.body.error.code).toBe("RESOURCE_CONFLICT");

    const versionPayload = {
      version: "1.0.0",
      specUrl: "https://docs.example.test/openapi.json",
    };
    const firstVersion = await request(app)
      .post(`/api/apis/${apiA._id}/versions`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send(versionPayload);
    expect(firstVersion.status).toBe(201);

    const duplicateVersion = await request(app)
      .post(`/api/apis/${apiA._id}/versions`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send(versionPayload);
    expect(duplicateVersion.status).toBe(409);
    expect(duplicateVersion.body.error.code).toBe("RESOURCE_CONFLICT");

    const period = {
      periodStart: "2026-12-01T00:00:00.000Z",
      periodEnd: "2026-12-02T00:00:00.000Z",
      requestCount: 100,
      errorCount: 2,
    };
    const firstSnapshot = await request(app)
      .post(`/api/apis/${apiA._id}/usage-snapshots`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send(period);
    expect(firstSnapshot.status).toBe(201);

    const duplicateSnapshot = await request(app)
      .post(`/api/apis/${apiA._id}/usage-snapshots`)
      .set("Authorization", `Bearer ${tenantA.accessToken}`)
      .send({ ...period, requestCount: 101 });
    expect(duplicateSnapshot.status).toBe(409);
    expect(duplicateSnapshot.body.error.code).toBe("RESOURCE_CONFLICT");
  });

  it("enforces viewer permissions and invalidates access after membership suspension", async () => {
    const account = await register("Viewer");
    const memberships = mongoose.connection.collection("compassmemberships");
    const membershipFilter = {
      organizationId: new mongoose.Types.ObjectId(account.organization.id),
      userId: new mongoose.Types.ObjectId(account.user.id),
    };
    await memberships.updateOne(membershipFilter, { $set: { role: "viewer" } });

    const login = await request(app).post("/api/auth/login").send({ email: account.user.email, password });
    expect(login.status).toBe(200);

    const read = await request(app).get("/api/apis").set("Authorization", `Bearer ${login.body.accessToken}`);
    expect(read.status).toBe(200);
    const createApiAttempt = await request(app)
      .post("/api/apis")
      .set("Authorization", `Bearer ${login.body.accessToken}`)
      .send({ name: "Viewer API", slug: "viewer-api", domain: "platform", protocol: "REST", baseUrl: "https://viewer.example.test", ownerTeam: "Platform" });
    expect(createApiAttempt.status).toBe(403);
    expect(createApiAttempt.body.error.code).toBe("FORBIDDEN");

    const createConsumerAttempt = await request(app)
      .post("/api/consumer-apps")
      .set("Authorization", `Bearer ${login.body.accessToken}`)
      .send({ name: "Viewer Consumer", slug: "viewer-consumer", ownerName: "Viewer", ownerEmail: "viewer@example.test" });
    expect(createConsumerAttempt.status).toBe(403);
    expect(createConsumerAttempt.body.error.code).toBe("FORBIDDEN");

    const auditRead = await request(app).get("/api/audit").set("Authorization", `Bearer ${login.body.accessToken}`);
    expect(auditRead.status).toBe(403);
    expect(auditRead.body.error.code).toBe("FORBIDDEN");
    const portfolioRead = await request(app).get("/api/insights/portfolio").set("Authorization", `Bearer ${login.body.accessToken}`);
    expect(portfolioRead.status).toBe(200);

    await memberships.updateOne(membershipFilter, { $set: { status: "suspended" } });
    const suspendedRead = await request(app).get("/api/apis").set("Authorization", `Bearer ${login.body.accessToken}`);
    expect(suspendedRead.status).toBe(403);
    expect(suspendedRead.body.error.code).toBe("MEMBERSHIP_REQUIRED");
  });

  it("allows only one concurrent refresh rotation and rejects replay and logout-revoked tokens", async () => {
    const account = await register("Refresh");
    const attempts = await Promise.all([
      request(app).post("/api/auth/refresh").send({ refreshToken: account.refreshToken }),
      request(app).post("/api/auth/refresh").send({ refreshToken: account.refreshToken }),
    ]);
    expect(attempts.map((response) => response.status).sort()).toEqual([200, 401]);
    const successfulRotation = attempts.find((response) => response.status === 200)!;

    const replay = await request(app).post("/api/auth/refresh").send({ refreshToken: account.refreshToken });
    expect(replay.status).toBe(401);
    expect(replay.body.error.code).toBe("INVALID_REFRESH_TOKEN");

    const logout = await request(app).post("/api/auth/logout").send({ refreshToken: successfulRotation.body.refreshToken });
    expect(logout.status).toBe(204);
    const revokedRefresh = await request(app).post("/api/auth/refresh").send({ refreshToken: successfulRotation.body.refreshToken });
    expect(revokedRefresh.status).toBe(401);
    expect(revokedRefresh.body.error.code).toBe("INVALID_REFRESH_TOKEN");
  });
});
