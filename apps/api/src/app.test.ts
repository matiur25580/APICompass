import {describe,it,expect} from "vitest";
import request from "supertest";
import {createApp} from "./app.js";
describe("APICompass foundation",()=>{it("serves liveness",async()=>{const r=await request(createApp()).get("/api/health/live");expect(r.status).toBe(200);expect(r.body).toMatchObject({status:"ok",service:"apicompass-api"});});it("protects the API catalog behind authentication",async()=>{const r=await request(createApp()).get("/api/apis");expect(r.status).toBe(401);expect(r.body.error.code).toBe("UNAUTHORIZED");});it("returns a stable 404 contract",async()=>{const r=await request(createApp()).get("/unknown");expect(r.status).toBe(404);expect(r.body.error.code).toBe("NOT_FOUND");});});
