import type { Context } from "@netlify/functions";
import { buildCourseFromOutline } from "../../server/lib/courseBuilder.js";
import {
  markCourseBuildJobBuilding,
  markCourseBuildJobCompleted,
  markCourseBuildJobFailed,
} from "../../server/lib/courseJobs.js";
import { createCourseSchema } from "../../server/lib/schemas.js";

export default async (request: Request, _context: Context) => {
  let jobId = "";

  try {
    const body = (await request.json()) as { jobId?: string; outline?: unknown };
    jobId = typeof body.jobId === "string" ? body.jobId : "";
    if (!jobId) throw new Error("Missing build job id");

    await markCourseBuildJobBuilding(jobId);
    const outline = createCourseSchema.parse(body.outline);
    const saved = await buildCourseFromOutline(outline);
    await markCourseBuildJobCompleted(jobId, saved.courseId);
  } catch (error) {
    if (jobId) {
      await markCourseBuildJobFailed(
        jobId,
        error instanceof Error ? error.message : "Unknown background build error",
      );
    }
    console.error(
      JSON.stringify({
        event: "course_build_background_error",
        jobId,
        error: error instanceof Error ? error.message : "Unknown background build error",
      }),
    );
  }
};

export const config = {
  path: "/api/course-build-background",
};
