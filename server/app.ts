import { Hono } from "hono";
import { ZodError } from "zod";
import { generateOutline } from "./lib/agnes.js";
import { buildCourseFromOutline } from "./lib/courseBuilder.js";
import {
  createCourseBuildJob,
  getCourseBuildJob,
  markCourseBuildJobFailed,
} from "./lib/courseJobs.js";
import { env, hasAgnes, hasSupabase, hasYoutube } from "./lib/env.js";
import { extractPdfText } from "./lib/pdf.js";
import { createCourseSchema } from "./lib/schemas.js";
import { getCourse, listCourses } from "./lib/courseStore.js";

export const app = new Hono();

app.get("/api/health", (c) =>
  c.json({
    ok: true,
    services: {
      agnes: hasAgnes,
      youtube: hasYoutube,
      supabase: hasSupabase,
    },
  }),
);

app.get("/api/courses", async (c) => {
  const search = c.req.query("search") ?? "";
  return c.json({ courses: await listCourses(search) });
});

app.get("/api/course-jobs/:id", async (c) => {
  const job = await getCourseBuildJob(c.req.param("id"));
  if (!job) return c.json({ error: "Course build job not found" }, 404);
  return c.json({ job });
});

app.get("/api/courses/:id", async (c) => {
  const course = await getCourse(c.req.param("id"));
  if (!course) return c.json({ error: "Course not found" }, 404);
  return c.json({ course });
});

app.post("/api/outline", async (c) => {
  try {
    const contentType = c.req.header("content-type") ?? "";
    let goal = "";
    let pdfFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await c.req.parseBody();
      goal = typeof form.goal === "string" ? form.goal : "";
      pdfFile = form.pdfFile instanceof File ? form.pdfFile : null;
    } else {
      const body = (await c.req.json().catch(() => ({}))) as { goal?: string };
      goal = typeof body.goal === "string" ? body.goal : "";
    }

    if (!goal.trim()) return c.json({ error: "Learning goal is required" }, 400);

    const pdf = await extractPdfText(pdfFile);
    const warnings = pdf.warning ? [pdf.warning] : [];
    const outline = await generateOutline(goal.trim(), pdf.text, warnings);
    return c.json({ outline });
  } catch (error) {
    if (error instanceof Error && error.name === "SafetyError") {
      return c.json({ error: error.message }, 422);
    }
    return c.json(
      {
        error: "Could not generate outline",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      500,
    );
  }
});

app.post("/api/courses", async (c) => {
  try {
    const body = await c.req.json();
    const outline = createCourseSchema.parse(body);

    if (env.useBackgroundBuilds) {
      const job = await createCourseBuildJob(outline);
      try {
        await invokeBackgroundBuild(c.req.url, job.id, outline);
      } catch (error) {
        await markCourseBuildJobFailed(
          job.id,
          error instanceof Error ? error.message : "Could not start background build",
        );
        throw error;
      }
      return c.json({ jobId: job.id, status: job.status }, 202);
    }

    const saved = await buildCourseFromOutline(outline);
    return c.json({ courseId: saved.courseId, storage: saved.storage });
  } catch (error) {
    if (error instanceof ZodError) {
      return c.json(
        {
          error: "Course outline is incomplete. Review the outline and try again.",
          details: error.issues.map(formatZodIssue).join(" "),
        },
        422,
      );
    }

    return c.json(
      {
        error: "Could not build course",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      500,
    );
  }
});

async function invokeBackgroundBuild(requestUrl: string, jobId: string, outline: ReturnType<typeof createCourseSchema.parse>) {
  const url = new URL("/api/course-build-background", requestUrl);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jobId, outline }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok && response.status !== 202) {
    throw new Error(`Could not start background build (${response.status})`);
  }
}

function formatZodIssue(issue: ZodError["issues"][number]) {
  const path = issue.path.length ? issue.path.join(".") : "outline";
  return `${path}: ${issue.message}.`;
}

app.notFound((c) => c.json({ error: "Not found" }, 404));

app.onError((error, c) =>
  c.json(
    {
      error: "Server error",
      details: error instanceof Error ? error.message : "Unknown error",
      port: env.port,
    },
    500,
  ),
);
