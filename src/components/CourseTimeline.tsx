import { Check, Play } from "lucide-react";
import type { CourseJson } from "../../shared/course";
import { formatDuration } from "../lib/format";
import { CoverImage } from "./CoverImage";

type CourseTimelineProps = {
  course: CourseJson;
  activeLessonId: string;
  completed: Set<string>;
  onSelect: (lessonId: string) => void;
};

export function CourseTimeline({
  course,
  activeLessonId,
  completed,
  onSelect,
}: CourseTimelineProps) {
  return (
    <aside className="timeline-panel">
      <div className="timeline-cover">
        <CoverImage src={course.coverImageUrl} />
        <div>
          <p className="eyebrow">Active course</p>
          <h1>{course.title}</h1>
        </div>
      </div>

      <div className="timeline-list">
        {course.units.map((unit, unitIndex) => (
          <section key={unit.id} className="timeline-unit">
            <div className="unit-label tabular">Unit {unitIndex + 1}</div>
            <h2>{unit.title.replace(/^Unit\s+\d+\s*/i, "")}</h2>
            {unit.lessons.map((lesson, lessonIndex) => {
              const active = lesson.id === activeLessonId;
              const done = completed.has(lesson.id);
              return (
                <button
                  type="button"
                  className={active ? "timeline-lesson active" : "timeline-lesson"}
                  key={lesson.id}
                  onClick={() => onSelect(lesson.id)}
                >
                  <span className={done ? "lesson-status done" : active ? "lesson-status active" : "lesson-status"}>
                    {done ? <Check size={13} /> : active ? <Play size={12} /> : lessonIndex + 1}
                  </span>
                  <span>
                    <strong>{lesson.title}</strong>
                    <small>{formatDuration(lesson.youtube.durationSeconds)}</small>
                  </span>
                </button>
              );
            })}
          </section>
        ))}
      </div>
    </aside>
  );
}
