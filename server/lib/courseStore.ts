import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CourseJson } from "../../shared/course.js";
import { courseToSummary, seedCourses, slugify, type CourseSummary } from "../../shared/course.js";
import { env, hasSupabase } from "./env.js";

type StoredCourse = {
  id: string;
  slug: string;
  title: string;
  goal: string;
  description: string;
  cover_image_url: string | null;
  course_json: CourseJson;
  lesson_count: number;
  unit_count: number;
  safety_status: string;
  visibility: string;
  source_mode: string;
  created_at: string;
};

const localStore = new Map<string, StoredCourse>();
const seedCreatedAt = new Date("2026-06-26T00:00:00.000Z").toISOString();

for (const course of seedCourses) {
  const summary = courseToSummary(course, seedCreatedAt);
  localStore.set(course.id, {
    id: course.id,
    slug: summary.slug,
    title: course.title,
    goal: course.goal,
    description: course.description,
    cover_image_url: course.coverImageUrl,
    course_json: course,
    lesson_count: summary.lessonCount,
    unit_count: summary.unitCount,
    safety_status: "approved",
    visibility: "public",
    source_mode: "youtube_metadata",
    created_at: seedCreatedAt,
  });
}

let supabase: SupabaseClient | null = null;

export function getSupabaseClient() {
  if (!hasSupabase) return null;
  if (!supabase) {
    supabase = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false },
    });
  }
  return supabase;
}

export async function listCourses(search = ""): Promise<CourseSummary[]> {
  const db = getSupabaseClient();
  if (db) {
    let query = db
      .from("courses")
      .select("id, slug, title, goal, description, cover_image_url, unit_count, lesson_count, created_at")
      .eq("visibility", "public")
      .eq("safety_status", "approved")
      .order("created_at", { ascending: false })
      .limit(40);

    const trimmed = search.trim();
    if (trimmed) {
      query = query.or(`title.ilike.%${trimmed}%,goal.ilike.%${trimmed}%,description.ilike.%${trimmed}%`);
    }

    const result = await withTimeout(query, 15_000);
    if (result && !result.error && result.data) {
      const { data } = result;
      return data.map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        goal: row.goal,
        description: row.description,
        coverImageUrl: row.cover_image_url,
        unitCount: row.unit_count,
        lessonCount: row.lesson_count,
        createdAt: row.created_at,
      }));
    }
  }

  const needle = search.trim().toLowerCase();
  return [...localStore.values()]
    .filter((row) => row.visibility === "public" && row.safety_status === "approved")
    .filter((row) => {
      if (!needle) return true;
      return `${row.title} ${row.goal} ${row.description}`.toLowerCase().includes(needle);
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      goal: row.goal,
      description: row.description,
      coverImageUrl: row.cover_image_url,
      unitCount: row.unit_count,
      lessonCount: row.lesson_count,
      createdAt: row.created_at,
    }));
}

export async function getCourse(id: string) {
  const db = getSupabaseClient();
  if (db) {
    const result = await withTimeout(
      db
        .from("courses")
        .select("course_json")
        .eq("id", id)
        .eq("visibility", "public")
        .eq("safety_status", "approved")
        .maybeSingle(),
      15_000,
    );
    if (result && !result.error && result.data?.course_json) {
      return result.data.course_json as CourseJson;
    }
  }

  return localStore.get(id)?.course_json ?? null;
}

export async function saveCourse(course: CourseJson) {
  const now = new Date().toISOString();
  const slug = `${slugify(course.title)}-${course.id.slice(0, 8)}`;
  const lessonCount = course.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
  const row: StoredCourse = {
    id: course.id,
    slug,
    title: course.title,
    goal: course.goal,
    description: course.description,
    cover_image_url: course.coverImageUrl,
    course_json: course,
    lesson_count: lessonCount,
    unit_count: course.units.length,
    safety_status: "approved",
    visibility: "public",
    source_mode: "youtube_metadata",
    created_at: now,
  };

  const db = getSupabaseClient();
  if (db) {
    const result = await withTimeout(db.from("courses").upsert(row, { onConflict: "id" }), 30_000);
    if (result && !result.error) return { id: course.id, storage: "supabase" as const };
  }

  localStore.set(course.id, row);
  return { id: course.id, storage: "local" as const };
}

export async function uploadCoverIfPossible(courseId: string, imageUrl: string | null) {
  const db = getSupabaseClient();
  if (!db || !imageUrl) return imageUrl;

  try {
    const cover = await coverToUpload(imageUrl);
    if (!cover) return imageUrl;
    const path = `${courseId}.${cover.extension}`;
    const upload = await withTimeout(
      db.storage
        .from(env.coverBucket)
        .upload(path, cover.bytes, { contentType: cover.contentType, upsert: true }),
      30_000,
    );
    if (!upload || upload.error) return imageUrl;
    const { data } = db.storage.from(env.coverBucket).getPublicUrl(path);
    return data.publicUrl || imageUrl;
  } catch {
    return imageUrl;
  }
}

async function coverToUpload(source: string) {
  if (source.startsWith("data:")) {
    const match = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/i.exec(source);
    if (!match) return null;
    const contentType = match[1].toLowerCase();
    const bytes = new Uint8Array(Buffer.from(match[2], "base64"));
    if (!bytes.length) return null;
    return {
      bytes,
      contentType,
      extension: extensionForContentType(contentType),
    };
  }

  if (!source.startsWith("http")) return null;
  const response = await fetch(source, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) return null;
  const contentType = response.headers.get("content-type")?.split(";")[0]?.toLowerCase() ?? "";
  const extension = extensionForContentType(contentType);
  if (!extension) return null;
  return {
    bytes: new Uint8Array(await response.arrayBuffer()),
    contentType,
    extension,
  };
}

function extensionForContentType(contentType: string) {
  if (contentType === "image/png") return "png";
  if (contentType === "image/jpeg") return "jpg";
  if (contentType === "image/webp") return "webp";
  return "";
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
