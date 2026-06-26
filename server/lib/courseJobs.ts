import { getSupabaseClient } from "./courseStore.js";
import type { OutlineInput } from "./schemas.js";

export type CourseBuildJobStatus = "queued" | "building" | "completed" | "failed";

export type CourseBuildJob = {
  id: string;
  status: CourseBuildJobStatus;
  outline: OutlineInput;
  courseId: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
};

type StoredCourseBuildJob = {
  id: string;
  status: CourseBuildJobStatus;
  outline_json: OutlineInput;
  course_id: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
};

const localJobs = new Map<string, StoredCourseBuildJob>();

export async function createCourseBuildJob(outline: OutlineInput) {
  const now = new Date().toISOString();
  const row: StoredCourseBuildJob = {
    id: crypto.randomUUID(),
    status: "queued",
    outline_json: outline,
    course_id: null,
    error: null,
    created_at: now,
    updated_at: now,
  };

  const db = getSupabaseClient();
  if (db) {
    const result = await withTimeout(db.from("course_build_jobs").insert(row), 10_000);
    if (!result || result.error) {
      throw new Error("Could not create course build job");
    }
  } else {
    localJobs.set(row.id, row);
  }

  return mapJob(row);
}

export async function getCourseBuildJob(id: string) {
  const db = getSupabaseClient();
  if (db) {
    const result = await withTimeout(
      db.from("course_build_jobs").select("*").eq("id", id).maybeSingle(),
      10_000,
    );
    if (result && !result.error && result.data) {
      return mapJob(result.data as StoredCourseBuildJob);
    }
    return null;
  }

  const row = localJobs.get(id);
  return row ? mapJob(row) : null;
}

export async function markCourseBuildJobBuilding(id: string) {
  await updateCourseBuildJob(id, { status: "building", error: null });
}

export async function markCourseBuildJobCompleted(id: string, courseId: string) {
  await updateCourseBuildJob(id, { status: "completed", course_id: courseId, error: null });
}

export async function markCourseBuildJobFailed(id: string, error: string) {
  await updateCourseBuildJob(id, { status: "failed", error });
}

async function updateCourseBuildJob(
  id: string,
  values: Partial<Pick<StoredCourseBuildJob, "status" | "course_id" | "error">>,
) {
  const updated_at = new Date().toISOString();
  const db = getSupabaseClient();
  if (db) {
    await withTimeout(
      db.from("course_build_jobs").update({ ...values, updated_at }).eq("id", id),
      10_000,
    );
    return;
  }

  const current = localJobs.get(id);
  if (!current) return;
  localJobs.set(id, { ...current, ...values, updated_at });
}

function mapJob(row: StoredCourseBuildJob): CourseBuildJob {
  return {
    id: row.id,
    status: row.status,
    outline: row.outline_json,
    courseId: row.course_id,
    error: row.error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function withTimeout<T>(operation: PromiseLike<T>, timeoutMs: number): Promise<T | null> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timeoutId = setTimeout(() => resolve(null), timeoutMs);
  });

  try {
    return await Promise.race([Promise.resolve(operation), timeout]);
  } catch {
    return null;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}
