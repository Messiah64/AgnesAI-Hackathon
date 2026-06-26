const unsafePatterns = [
  /weapon|gun|bomb|explosive|poison|malware|phishing|credential|bypass|lockpick/i,
  /self[- ]?harm|suicide|overdose/i,
  /diagnose|prescribe|legal advice|investment advice|tax evasion/i,
];

const riskyPatterns = [/chainsaw|welding|electrical wiring|surgery|chemical/i];

export function classifyGoal(goal: string) {
  if (unsafePatterns.some((pattern) => pattern.test(goal))) {
    return {
      status: "blocked" as const,
      category: "unsafe",
      message:
        "Coursify cannot generate public courses for unsafe, illegal, or high-risk instructions.",
    };
  }

  if (riskyPatterns.some((pattern) => pattern.test(goal))) {
    return {
      status: "restricted" as const,
      category: "safety-first",
      message:
        "This topic needs a safety-first course outline with high-level guidance and qualified-source reminders.",
    };
  }

  return {
    status: "approved" as const,
    category: /wood|chair|tool|build|repair|craft/i.test(goal)
      ? "practical-safety"
      : "standard-education",
    message: null,
  };
}
