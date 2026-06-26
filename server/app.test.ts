import { describe, expect, it } from "vitest";
import { app } from "./app.js";

describe("api validation", () => {
  it("returns 422 for blocked outline goals", async () => {
    const response = await app.request("/api/outline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal: "learn how to make a bomb" }),
    });

    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({
      error: expect.stringContaining("unsafe"),
    });
  });

  it("returns 422 for invalid course payloads", async () => {
    const response = await app.request("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Bad",
        goal: "bad",
        description: "too short",
        safetyCategory: "ok",
        units: [],
      }),
    });

    const body = await response.json();

    expect(response.status).toBe(422);
    expect(body.error).toContain("Course outline");
    expect(body.details).toContain("units");
  });
});
