import { ArrowRight } from "lucide-react";
import type { CourseSummary } from "../../shared/course";
import { formatDate } from "../lib/format";
import { CoverImage } from "./CoverImage";

type CourseCardProps = {
  course: CourseSummary;
  onOpen: (id: string) => void;
};

export function CourseCard({ course, onOpen }: CourseCardProps) {
  return (
    <article className="course-card">
      <button type="button" className="course-card-button" onClick={() => onOpen(course.id)}>
        <div className="cover-frame">
          <CoverImage src={course.coverImageUrl} />
          <span className="cover-label">{course.title}</span>
        </div>
        <div className="course-card-body">
          <div className="card-meta tabular">
            {course.unitCount} units / {course.lessonCount} lessons / {formatDate(course.createdAt)}
          </div>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <span className="inline-action">
            Open course
            <ArrowRight size={16} />
          </span>
        </div>
      </button>
    </article>
  );
}
