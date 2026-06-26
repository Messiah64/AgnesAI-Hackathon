import { GripVertical } from "lucide-react";
import type { CourseOutline } from "../../shared/course";

type OutlineEditorProps = {
  outline: CourseOutline;
  onChange: (outline: CourseOutline) => void;
};

export function OutlineEditor({ outline, onChange }: OutlineEditorProps) {
  const updateUnit = (unitIndex: number, value: string) => {
    const next = structuredClone(outline);
    next.units[unitIndex].title = value;
    onChange(next);
  };

  const updateLessonTitle = (unitIndex: number, lessonIndex: number, value: string) => {
    const next = structuredClone(outline);
    const lesson = next.units[unitIndex].lessons[lessonIndex];
    lesson.title = value;
    lesson.searchQuery = buildHiddenSearchQuery(next.goal, value);
    onChange(next);
  };

  return (
    <section className="outline-editor" aria-label="Generated course outline">
      <div className="outline-head">
        <div>
          <p className="eyebrow">Editable outline</p>
          <h2>{outline.title}</h2>
        </div>
        <span className="outline-count tabular">3 units / 9 lessons</span>
      </div>

      <div className="outline-units">
        {outline.units.map((unit, unitIndex) => (
          <div className="outline-unit" key={unit.id ?? unitIndex}>
            <label>
              <span>Unit {unitIndex + 1}</span>
              <input
                value={unit.title}
                onChange={(event) => updateUnit(unitIndex, event.target.value)}
              />
            </label>

            <div className="outline-lessons">
              {unit.lessons.map((lesson, lessonIndex) => (
                <div className="outline-lesson" key={lesson.id ?? lessonIndex}>
                  <GripVertical size={16} aria-hidden />
                  <label className="lesson-title-field">
                    <span>Lesson {lessonIndex + 1}</span>
                    <input
                      value={lesson.title}
                      onChange={(event) =>
                        updateLessonTitle(unitIndex, lessonIndex, event.target.value)
                      }
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function buildHiddenSearchQuery(goal: string, lessonTitle: string) {
  return `${goal} ${lessonTitle} tutorial`.replace(/\s+/g, " ").trim();
}
