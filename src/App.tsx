import { AlertCircle, ArrowRight, FileText, Loader2, Search, Upload } from "lucide-react";
import React from "react";
import type { BuildStep, CourseJson, CourseOutline, CourseSummary, Lesson } from "../shared/course";
import { AppShell } from "./components/AppShell";
import { BuildProgress } from "./components/BuildProgress";
import { CourseCard } from "./components/CourseCard";
import { CourseTimeline } from "./components/CourseTimeline";
import { OutlineEditor } from "./components/OutlineEditor";
import { QuizPanel } from "./components/QuizPanel";
import { VideoLesson } from "./components/VideoLesson";
import { api } from "./lib/api";
import { getProgress, saveProgress } from "./lib/progress";

const buildSteps: BuildStep[] = [
  "Planning",
  "Finding videos",
  "Writing summaries",
  "Generating quiz",
  "Creating cover",
  "Publishing",
];

export default function App() {
  const [route, setRoute] = React.useState(() => window.location.pathname);
  const [progressLabel, setProgressLabel] = React.useState<string | undefined>();

  React.useEffect(() => {
    const handlePop = () => setRoute(window.location.pathname);
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  const navigate = React.useCallback((path: string) => {
    window.history.pushState({}, "", path);
    setRoute(path);
  }, []);

  return (
    <AppShell route={route} onNavigate={navigate} progressLabel={progressLabel}>
      {route.startsWith("/create") ? (
        <CreateScreen onNavigate={navigate} />
      ) : route.startsWith("/course/") ? (
        <CourseScreen
          courseId={route.split("/")[2]}
          onProgressLabel={setProgressLabel}
          onNavigate={navigate}
        />
      ) : (
        <LibraryScreen onNavigate={navigate} />
      )}
    </AppShell>
  );
}

function LibraryScreen({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [courses, setCourses] = React.useState<CourseSummary[]>([]);
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true);
      api
        .listCourses(search)
        .then((result) => {
          setCourses(result.courses);
          setError("");
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoading(false));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [search]);

  return (
    <div className="page library-page">
      <section className="library-intro">
        <div>
          <p className="eyebrow">Public course library</p>
          <h1>Generated courses students can actually take.</h1>
        </div>
      </section>

      <div className="search-row">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search chair building, calculus, design..."
        />
      </div>

      {error && <Notice tone="error">{error}</Notice>}
      {loading ? (
        <div className="loading-line">
          <Loader2 className="spin" size={18} />
          Loading courses
        </div>
      ) : (
        <div className="course-grid">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} onOpen={(id) => onNavigate(`/course/${id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}

function CreateScreen({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [goal, setGoal] = React.useState("I want to learn how to build a wooden chair from scratch");
  const [file, setFile] = React.useState<File | null>(null);
  const [outline, setOutline] = React.useState<CourseOutline | null>(null);
  const [loadingOutline, setLoadingOutline] = React.useState(false);
  const [building, setBuilding] = React.useState(false);
  const [activeStep, setActiveStep] = React.useState<BuildStep | null>(null);
  const [error, setError] = React.useState("");

  const generateOutline = async () => {
    setError("");
    setOutline(null);
    setLoadingOutline(true);
    try {
      const result = await api.generateOutline(goal, file);
      setOutline(result.outline);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate outline");
    } finally {
      setLoadingOutline(false);
    }
  };

  const buildCourse = async () => {
    if (!outline) return;
    setBuilding(true);
    setError("");
    let stepIndex = 0;
    setActiveStep(buildSteps[0]);
    const timer = window.setInterval(() => {
      stepIndex = Math.min(stepIndex + 1, buildSteps.length - 1);
      setActiveStep(buildSteps[stepIndex]);
    }, 1100);

    try {
      const result = await api.createCourse(outline);
      if ("courseId" in result) {
        onNavigate(`/course/${result.courseId}`);
        return;
      }

      setActiveStep("Publishing");
      const courseId = await waitForCourseBuild(result.jobId);
      onNavigate(`/course/${courseId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build course");
    } finally {
      window.clearInterval(timer);
      setBuilding(false);
      setActiveStep(null);
    }
  };

  return (
    <div className="page create-page">
      <section className="create-layout">
        <div className="create-copy">
          <p className="eyebrow">Create Course</p>
          <h1>What are you learning next?</h1>
        </div>

        <form
          className="create-form"
          onSubmit={(event) => {
            event.preventDefault();
            void generateOutline();
          }}
        >
          <label>
            <span>Learning goal</span>
            <textarea
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              rows={4}
              placeholder="I want to learn..."
            />
          </label>

          <label className="file-drop">
            <Upload size={18} />
            <span>{file ? file.name : "Optional PDF context"}</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>

          <button className="primary-button full" type="submit" disabled={loadingOutline || !goal.trim()}>
            {loadingOutline ? <Loader2 size={16} className="spin" /> : <FileText size={16} />}
            Generate Outline
          </button>
        </form>
      </section>

      {error && <Notice tone="error">{error}</Notice>}
      {outline?.warnings?.length ? (
        <Notice tone="warm">{outline.warnings.join(" ")}</Notice>
      ) : null}

      {outline && (
        <div className="editor-build-grid">
          <OutlineEditor outline={outline} onChange={setOutline} />
          <aside className="build-panel">
            <p className="eyebrow">Build Course</p>
            <h2>Review, then publish.</h2>
            <p>
              The next step builds the public course from your edited outline.
            </p>
            {building && <BuildProgress activeStep={activeStep} />}
            <button className="primary-button full" type="button" disabled={building} onClick={buildCourse}>
              {building ? <Loader2 size={16} className="spin" /> : <ArrowRight size={16} />}
              Build Course
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

function CourseScreen({
  courseId,
  onProgressLabel,
  onNavigate,
}: {
  courseId: string;
  onProgressLabel: (label?: string) => void;
  onNavigate: (path: string) => void;
}) {
  const [course, setCourse] = React.useState<CourseJson | null>(null);
  const [activeLessonId, setActiveLessonId] = React.useState("");
  const [completed, setCompleted] = React.useState<Set<string>>(() => new Set());
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    setLoading(true);
    api
      .getCourse(courseId)
      .then((result) => {
        setCourse(result.course);
        setActiveLessonId(result.course.units[0]?.lessons[0]?.id ?? "");
        setCompleted(getProgress(result.course.id));
        setError("");
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [courseId]);

  React.useEffect(() => {
    if (!course) return;
    saveProgress(course.id, completed);
    const total = course.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
    onProgressLabel(`${completed.size}/${total} lessons complete`);
    return () => onProgressLabel(undefined);
  }, [completed, course, onProgressLabel]);

  if (loading) {
    return (
      <div className="page">
        <div className="loading-line">
          <Loader2 className="spin" size={18} />
          Loading course
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="page">
        <Notice tone="error">{error || "Course not found"}</Notice>
        <button className="primary-button" type="button" onClick={() => onNavigate("/library")}>
          Back to Library
        </button>
      </div>
    );
  }

  const activeLesson = findLesson(course, activeLessonId) ?? course.units[0].lessons[0];

  return (
    <div className="course-player">
      <CourseTimeline
        course={course}
        activeLessonId={activeLesson.id}
        completed={completed}
        onSelect={setActiveLessonId}
      />
      <VideoLesson lesson={activeLesson} courseCaveat={course.guardrails.summaryCaveat} />
      <QuizPanel
        lesson={activeLesson}
        onComplete={() => {
          setCompleted((current) => new Set(current).add(activeLesson.id));
          const next = findNextLesson(course, activeLesson.id);
          if (next) setActiveLessonId(next.id);
        }}
      />
    </div>
  );
}

function Notice({ children, tone }: { children: React.ReactNode; tone: "error" | "warm" }) {
  return (
    <div className={`notice ${tone}`}>
      <AlertCircle size={17} />
      {children}
    </div>
  );
}

async function waitForCourseBuild(jobId: string) {
  const startedAt = Date.now();
  const timeoutMs = 15 * 60 * 1000;

  while (Date.now() - startedAt < timeoutMs) {
    await delay(1_500);
    const { job } = await api.getCourseJob(jobId);

    if (job.status === "completed" && job.courseId) return job.courseId;
    if (job.status === "failed") {
      throw new Error(job.error || "Course build failed");
    }
  }

  throw new Error("Course build is still running. Refresh the library in a moment.");
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function findLesson(course: CourseJson, lessonId: string): Lesson | null {
  for (const unit of course.units) {
    const lesson = unit.lessons.find((item) => item.id === lessonId);
    if (lesson) return lesson;
  }
  return null;
}

function findNextLesson(course: CourseJson, lessonId: string): Lesson | null {
  const lessons = course.units.flatMap((unit) => unit.lessons);
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  return lessons[index + 1] ?? null;
}
