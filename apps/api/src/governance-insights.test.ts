import {describe,it,expect} from "vitest";
import {calculateGovernanceRisk} from "./governance-insights.js";
describe("API governance risk score",()=>{
 it("starts healthy when no governance risk signals exist",()=>{
  const result=calculateGovernanceRisk({lifecycle:"active",overdueReviews:0,sunsetVersions:0,requestCount:0,errorCount:0});
  expect(result.score).toBe(100);expect(result.band).toBe("healthy");expect(result.errorRate).toBeNull();expect(result.usageAvailable).toBe(false);
 });
 it("applies bounded review, lifecycle, sunset and error-rate penalties transparently",()=>{
  const result=calculateGovernanceRisk({lifecycle:"deprecated",overdueReviews:3,sunsetVersions:2,requestCount:100,errorCount:12});
  expect(result.penalties).toEqual({overdueReviews:30,lifecycle:15,sunsetVersions:20,errorRate:20});
  expect(result.score).toBe(15);expect(result.band).toBe("critical");expect(result.errorRate).toBeCloseTo(.12);
 });
 it("does not penalize small imported error rates and clamps score at zero",()=>{
  const low=calculateGovernanceRisk({lifecycle:"active",overdueReviews:0,sunsetVersions:0,requestCount:100,errorCount:2});
  expect(low.score).toBe(100);expect(low.penalties.errorRate).toBe(0);
  const severe=calculateGovernanceRisk({lifecycle:"retired",overdueReviews:20,sunsetVersions:10,requestCount:10,errorCount:10});
  expect(severe.score).toBe(0);
 });
});
