import type { CourseJson, OutlineUnit } from "../../shared/course.js";
import { generateCoverUrl, generateLessonContent } from "./agnes.js";
import { env } from "./env.js";
import { parallelMap } from "./parallel.js";
import { createCourseSchema } from "./schemas.js";
import { saveCourse, uploadCoverIfPossible } from "./courseStore.js";
import { searchVideos, selectCandidate } from "./youtube.js";

type BuildCourseOptions = {
  courseId?: string;
};

export async function buildCourseFromOutline(body: unknown, options: BuildCourseOptions = {}) {
  const outline = withOutlineIds(createCourseSchema.parse(body));
  const courseId = options.courseId ?? crypto.randomUUID();
  const buildStarted = Date.now();
  const coverTask = generateCoverUrl(outline.title, outline.goal).then((coverUrl) =>
    uploadCoverIfPossible(courseId, coverUrl),
  );
  const lessons = outline.units.flatMap((unit) => unit.lessons);

  const videoStarted = Date.now();
  const selectedVideos = await parallelMap(
    lessons,
    env.courseBuildParallelism,
    async (lesson) => {
      const candidates = await searchVideos(lesson.searchQuery);
      const selected = selectCandidate(lesson.searchQuery, candidates);
      return {
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        lessonObjective: lesson.objective,
        video: {
          ...selected,
          selectionReason:
            selected.fallbackReason
              ? `Curated fallback selected because live YouTube search was unavailable. ${selected.fallbackReason}`
              : selected.embeddable === false
                ? "Fallback selected because embeddable metadata was unavailable."
                : selected.captionAvailable
                  ? "Selected for semantic fit, practical duration, embeddability, and available captions."
                  : "Selected for semantic fit, practical duration, embeddability, and available YouTube metadata.",
        },
      };
    },
  );
  const videoMs = Date.now() - videoStarted;

  const lessonStarted = Date.now();
  const lessonPack = await generateLessonContent(outline, selectedVideos);
  const lessonMs = Date.now() - lessonStarted;

  const coverStarted = Date.now();
  const storedCoverUrl = await coverTask;
  const coverMs = Date.now() - coverStarted;

  const course: CourseJson = {
    id: courseId,
    title: outline.title,
    goal: outline.goal,
    description: outline.description,
    coverImageUrl: storedCoverUrl,
    units: materializeUnits(outline.units, selectedVideos, lessonPack.lessons),
    guardrails: {
      sourceMode: "youtube_metadata",
      summaryCaveat:
        "AI lesson overview based on YouTube metadata. Open the source video for the complete lesson.",
      safetyCategory: outline.safetyCategory,
    },
  };

  const saveStarted = Date.now();
  const saved = await saveCourse(course);
  const saveMs = Date.now() - saveStarted;
  console.log(
    JSON.stringify({
      event: "course_build_timing",
      courseId,
      lessonCount: lessons.length,
      parallelism: env.courseBuildParallelism,
      videoMs,
      lessonMs,
      coverWaitMs: coverMs,
      saveMs,
      totalMs: Date.now() - buildStarted,
    }),
  );
  return { courseId: saved.id, storage: saved.storage };
}

function materializeUnits(
  units: OutlineUnit[],
  selectedVideos: {
    lessonId: string;
    lessonTitle: string;
    lessonObjective: string;
    video: {
      videoId: string;
      title: string;
      channelTitle: string;
      description: string;
      durationSeconds: number | null;
      viewCount: number | null;
      likeCount: number | null;
      publishedAt: string | null;
      captionAvailable?: boolean;
      selectionReason: string;
    };
  }[],
  lessonContents: {
    lessonId: string;
    summary: string;
    keyTakeaways: string[];
    quiz: {
      question: string;
      choices: string[];
      correctChoiceIndex: number;
      explanation: string;
    }[];
  }[],
) {
  const videoByLesson = new Map(selectedVideos.map((entry) => [entry.lessonId, entry]));
  const contentByLesson = new Map(lessonContents.map((entry) => [entry.lessonId, entry]));

  return units.map((unit, unitIndex) => ({
    id: unit.id ?? `unit-${unitIndex + 1}`,
    title: unit.title,
    objective: unit.objective,
    lessons: unit.lessons.map((lesson, lessonIndex) => {
      const lessonId = lesson.id ?? `u${unitIndex + 1}-lesson-${lessonIndex + 1}`;
      const video = videoByLesson.get(lessonId) ?? selectedVideos[0];
      const content = contentByLesson.get(lessonId);
      return {
        id: lessonId,
        title: lesson.title,
        objective: lesson.objective,
        searchQuery: lesson.searchQuery,
        youtube: {
          videoId: video.video.videoId,
          url: `https://www.youtube.com/watch?v=${video.video.videoId}`,
          embedUrl: `https://www.youtube.com/embed/${video.video.videoId}`,
          title: video.video.title,
          channelTitle: video.video.channelTitle,
          description: video.video.description,
          durationSeconds: video.video.durationSeconds,
          viewCount: video.video.viewCount,
          likeCount: video.video.likeCount,
          publishedAt: video.video.publishedAt,
          captionAvailable: video.video.captionAvailable,
          selectionReason: video.video.selectionReason,
        },
        summary:
          content?.summary ??
          `${lesson.title} introduces the objective using selected YouTube metadata.`,
        keyTakeaways: content?.keyTakeaways ?? [lesson.objective],
        quiz:
          content?.quiz ??
          [
            {
              question: `What is the goal of ${lesson.title}?`,
              choices: [
                lesson.objective,
                `A topic unrelated to ${lesson.title}`,
                "Only the course navigation",
              ],
              correctChoiceIndex: 0,
              explanation: "The lesson objective is the intended focus.",
            },
          ],
      };
    }),
  }));
}

function withOutlineIds(outline: ReturnType<typeof createCourseSchema.parse>) {
  return {
    ...outline,
    units: outline.units.map((unit, unitIndex) => ({
      ...unit,
      id: unit.id ?? `unit-${unitIndex + 1}`,
      lessons: unit.lessons.map((lesson, lessonIndex) => ({
        ...lesson,
        id: lesson.id ?? `u${unitIndex + 1}-lesson-${lessonIndex + 1}`,
      })),
    })),
  };
}
