import type { CourseJson, CourseOutline, CourseSummary } from "../../shared/course";

type ErrorPayload = {
  error?: string;
  details?: string;
};

export type CreateCourseResult =
  | { courseId: string; storage: "local" | "supabase" }
  | { jobId: string; status: CourseBuildJob["status"] };

export type CourseBuildJob = {
  id: string;
  status: "queued" | "building" | "completed" | "failed";
  courseId: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
};

const transientStatuses = new Set([502, 503, 504]);

async function request<T>(path: string, init?: RequestInit, attempt = 0): Promise<T> {
  const method = init?.method ?? "GET";
  let response: Response;

  try {
    response = await fetch(path, init);
  } catch {
    if (method === "GET" && attempt < 2) {
      await waitForRetry(attempt);
      return request<T>(path, init, attempt + 1);
    }
    throw new Error("Could not reach the Coursify API. Make sure the dev server is still running.");
  }

  const data = (await response.json().catch(() => ({}))) as T & ErrorPayload;
  if (!response.ok && method === "GET" && transientStatuses.has(response.status) && attempt < 2) {
    await waitForRetry(attempt);
    return request<T>(path, init, attempt + 1);
  }

  if (!response.ok) {
    throw new Error(messageForFailure(response.status, data));
  }

  return data;
}

function waitForRetry(attempt: number) {
  return new Promise((resolve) => window.setTimeout(resolve, 350 * (attempt + 1)));
}

function messageForFailure(status: number, data: ErrorPayload) {
  if (data.error) return data.error;
  if (data.details) return data.details;
  if (transientStatuses.has(status)) {
    return "Coursify API is still starting. Please try again in a moment.";
  }
  return `Request failed (${status})`;
}

export const api = {
  health: () =>
    request<{
      ok: boolean;
      services: { agnes: boolean; youtube: boolean; supabase: boolean };
    }>("/api/health"),

  listCourses: (search = "") =>
    request<{ courses: CourseSummary[] }>(
      `/api/courses${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    ),

  getCourse: (id: string) =>
    request<{ course: CourseJson }>(`/api/courses/${encodeURIComponent(id)}`),

  generateOutline: (goal: string, file: File | null) => {
    if (file) {
      const form = new FormData();
      form.set("goal", goal);
      form.set("pdfFile", file);
      return request<{ outline: CourseOutline }>("/api/outline", {
        method: "POST",
        body: form,
      });
    }

    return request<{ outline: CourseOutline }>("/api/outline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal }),
    });
  },

  createCourse: (outline: CourseOutline) =>
    request<CreateCourseResult>("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(outline),
    }),

  getCourseJob: (id: string) =>
    request<{ job: CourseBuildJob }>(`/api/course-jobs/${encodeURIComponent(id)}`),
};
