import { describe, expect, it } from "vitest";
import { courseToSummary, seedCourses, slugify } from "./course.js";

describe("course helpers", () => {
  it("creates stable summaries", () => {
    const summary = courseToSummary(seedCourses[0], "2026-06-26T00:00:00.000Z");
    expect(summary.lessonCount).toBe(9);
    expect(summary.unitCount).toBe(3);
    expect(summary.slug).toContain("build-a-wooden-chair");
  });

  it("slugifies empty names safely", () => {
    expect(slugify("!!!", "fallback")).toBe("fallback");
  });
});
