type StoredProgress = {
  completedLessonIds: string[];
};

export function getProgress(courseId: string) {
  try {
    const raw = localStorage.getItem(key(courseId));
    if (!raw) return new Set<string>();
    const parsed = JSON.parse(raw) as StoredProgress;
    return new Set(parsed.completedLessonIds ?? []);
  } catch {
    return new Set<string>();
  }
}

export function saveProgress(courseId: string, completedLessonIds: Set<string>) {
  const payload: StoredProgress = {
    completedLessonIds: [...completedLessonIds],
  };
  localStorage.setItem(key(courseId), JSON.stringify(payload));
}

function key(courseId: string) {
  return `course:${courseId}:progress`;
}
