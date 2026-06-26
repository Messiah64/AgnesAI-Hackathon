import { z } from "zod";

const quizSchema = z.object({
  question: z.string().min(4),
  choices: z.array(z.string().min(1)).min(3).max(5),
  correctChoiceIndex: z.number().int().min(0),
  explanation: z.string().min(4),
});

export const outlineLessonSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2),
  objective: z.string().min(8),
  searchQuery: z.string().min(3),
});

export const outlineUnitSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2),
  objective: z.string().min(8),
  lessons: z.array(outlineLessonSchema).length(3),
});

export const outlineSchema = z.object({
  title: z.string().min(2),
  goal: z.string().min(4),
  description: z.string().min(8),
  safetyCategory: z.string().min(2),
  warnings: z.array(z.string()).optional(),
  units: z.array(outlineUnitSchema).length(3),
});

export const createCourseSchema = outlineSchema;

export const videoCandidateSchema = z.object({
  videoId: z.string(),
  title: z.string(),
  channelTitle: z.string(),
  description: z.string(),
  durationSeconds: z.number().nullable(),
  viewCount: z.number().nullable(),
  likeCount: z.number().nullable(),
  publishedAt: z.string().nullable(),
  captionAvailable: z.boolean().optional(),
  embeddable: z.boolean().optional(),
  fallbackReason: z.string().optional(),
});

export const lessonContentSchema = z.object({
  lessonId: z.string(),
  selectedVideoId: z.string().optional(),
  summary: z.string().min(20),
  keyTakeaways: z.array(z.string().min(4)).min(3).max(6),
  quiz: z.array(quizSchema).min(2).max(4),
});

export const lessonContentPackSchema = z.object({
  lessons: z.array(lessonContentSchema),
});

export type OutlineInput = z.infer<typeof outlineSchema>;
export type VideoCandidateInput = z.infer<typeof videoCandidateSchema>;
export type LessonContentPack = z.infer<typeof lessonContentPackSchema>;
