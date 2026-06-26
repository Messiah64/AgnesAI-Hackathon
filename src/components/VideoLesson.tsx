import { ExternalLink } from "lucide-react";
import type { Lesson } from "../../shared/course";
import { formatDuration } from "../lib/format";

type VideoLessonProps = {
  lesson: Lesson;
  courseCaveat: string;
};

export function VideoLesson({ lesson, courseCaveat }: VideoLessonProps) {
  return (
    <section className="video-column">
      <div className="lesson-head">
        <p className="eyebrow">Current lesson</p>
        <h1>{lesson.title}</h1>
        <p>{lesson.objective}</p>
      </div>

      <div className="video-frame">
        <iframe
          src={lesson.youtube.embedUrl}
          title={lesson.youtube.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      <div className="summary-section">
        <div className="summary-main">
          <p className="eyebrow">Summary</p>
          <p>{lesson.summary}</p>
        </div>

        <div className="takeaways">
          <p className="eyebrow">Key takeaways</p>
          <ul>
            {lesson.keyTakeaways.map((takeaway) => (
              <li key={takeaway}>{takeaway}</li>
            ))}
          </ul>
        </div>
      </div>

      <footer className="source-box">
        <div>
          <p className="eyebrow">Source</p>
          <strong>{lesson.youtube.title}</strong>
          <span>
            {lesson.youtube.channelTitle} / {formatDuration(lesson.youtube.durationSeconds)}
          </span>
          <small>{courseCaveat}</small>
          <small>{lesson.youtube.selectionReason}</small>
        </div>
        <a href={lesson.youtube.url} target="_blank" rel="noreferrer">
          Open
          <ExternalLink size={15} />
        </a>
      </footer>
    </section>
  );
}
