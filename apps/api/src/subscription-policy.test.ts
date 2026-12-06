import {describe,it,expect} from "vitest";
import {canTransitionSubscription,effectiveSubscriptionStatus} from "./subscription-policy.js";
describe("API subscription lifecycle policy",()=>{
 it("allows active subscriptions to suspend or revoke",()=>{
  expect(canTransitionSubscription("active","suspended")).toBe(true);
  expect(canTransitionSubscription("active","revoked")).toBe(true);
 });
 it("allows suspended subscriptions to resume or revoke but makes revoked terminal",()=>{
  expect(canTransitionSubscription("suspended","active")).toBe(true);
  expect(canTransitionSubscription("suspended","revoked")).toBe(true);
  expect(canTransitionSubscription("revoked","active")).toBe(false);
  expect(canTransitionSubscription("revoked","suspended")).toBe(false);
 });
 it("treats an active subscription past expiry as expired without mutating stored status",()=>{
  expect(effectiveSubscriptionStatus("active",new Date("2025-01-01T00:00:00Z"),new Date("2025-01-02T00:00:00Z"))).toBe("expired");
  expect(effectiveSubscriptionStatus("active",new Date("2027-01-02T00:00:00Z"),new Date("2027-01-01T00:00:00Z"))).toBe("active");
  expect(effectiveSubscriptionStatus("revoked",new Date("2025-01-01T00:00:00Z"),new Date("2025-01-02T00:00:00Z"))).toBe("revoked");
 });
});
