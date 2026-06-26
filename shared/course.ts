export type QuizQuestion = {
  question: string;
  choices: string[];
  correctChoiceIndex: number;
  explanation: string;
};

export type YouTubeVideo = {
  videoId: string;
  url: string;
  embedUrl: string;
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

export type Lesson = {
  id: string;
  title: string;
  objective: string;
  searchQuery: string;
  youtube: YouTubeVideo;
  summary: string;
  keyTakeaways: string[];
  quiz: QuizQuestion[];
};

export type Unit = {
  id: string;
  title: string;
  objective: string;
  lessons: Lesson[];
};

export type CourseJson = {
  id: string;
  title: string;
  goal: string;
  description: string;
  coverImageUrl: string | null;
  units: Unit[];
  guardrails: {
    sourceMode: "youtube_metadata";
    summaryCaveat: string;
    safetyCategory: string;
  };
};

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  goal: string;
  description: string;
  coverImageUrl: string | null;
  unitCount: number;
  lessonCount: number;
  createdAt: string;
};

export type OutlineLesson = {
  id: string;
  title: string;
  objective: string;
  searchQuery: string;
};

export type OutlineUnit = {
  id: string;
  title: string;
  objective: string;
  lessons: OutlineLesson[];
};

export type CourseOutline = {
  title: string;
  goal: string;
  description: string;
  safetyCategory: string;
  units: OutlineUnit[];
  warnings?: string[];
};

export type BuildStep =
  | "Planning"
  | "Finding videos"
  | "Writing summaries"
  | "Generating quiz"
  | "Creating cover"
  | "Publishing";

export function courseToSummary(course: CourseJson, createdAt: string): CourseSummary {
  return {
    id: course.id,
    slug: slugify(course.title, course.id),
    title: course.title,
    goal: course.goal,
    description: course.description,
    coverImageUrl: course.coverImageUrl,
    unitCount: course.units.length,
    lessonCount: course.units.reduce((sum, unit) => sum + unit.lessons.length, 0),
    createdAt,
  };
}

export function slugify(value: string, fallback = "course") {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 72);
  return slug || fallback;
}

function svgCover(title: string, accent: string, motif: string) {
  const safeTitle = title.replace(/[<>&"]/g, "");
  const safeMotif = motif.replace(/[<>&"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#f5eee4"/><rect x="54" y="54" width="1172" height="612" rx="28" fill="#fff" stroke="rgba(0,0,0,.10)"/><circle cx="1080" cy="160" r="92" fill="${accent}" opacity=".16"/><path d="M110 520 C260 360 360 560 500 410 S780 250 1160 480" fill="none" stroke="${accent}" stroke-width="22" stroke-linecap="round" opacity=".45"/><text x="112" y="198" font-family="Inter, Arial, sans-serif" font-size="34" fill="#6d6259" font-weight="700" letter-spacing="4">COURSIFY</text><text x="112" y="338" font-family="Inter, Arial, sans-serif" font-size="78" fill="#111" font-weight="900">${safeTitle}</text><text x="116" y="438" font-family="Inter, Arial, sans-serif" font-size="34" fill="#4a2f22" font-weight="700">${safeMotif}</text></svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

const metadataCaveat =
  "AI lesson overview based on YouTube metadata. Open the source video for the complete lesson.";

export const seedCourses: CourseJson[] = [
  {
    id: "seed-chair",
    title: "Build a Wooden Chair",
    goal: "Learn how to build a simple wooden chair from scratch.",
    description:
      "A practical beginner path through tools, wood selection, joinery, assembly, sanding, and finishing.",
    coverImageUrl: svgCover("Build a Wooden Chair", "#d85f24", "Tools, joints, assembly, finish"),
    guardrails: {
      sourceMode: "youtube_metadata",
      summaryCaveat: metadataCaveat,
      safetyCategory: "practical-safety",
    },
    units: [
      {
        id: "chair-u1",
        title: "Unit 1 Foundations",
        objective: "Understand safety, tools, and material choices before cutting wood.",
        lessons: [
          sampleLesson("chair-l1", "Workshop Safety and Measurement", "Learn safe setup, measuring, and planning habits.", "woodworking safety measuring basics"),
          sampleLesson("chair-l2", "Choosing Wood and Tools", "Compare lumber types and essential beginner tools.", "choosing wood for chair building beginner tools"),
          sampleLesson("chair-l3", "Reading a Simple Chair Plan", "Break a chair project into parts, dimensions, and sequence.", "simple wooden chair plan explained"),
        ],
      },
      {
        id: "chair-u2",
        title: "Unit 2 Joinery",
        objective: "Learn how chair parts connect and stay square.",
        lessons: [
          sampleLesson("chair-l4", "Basic Joinery for Chairs", "Understand screws, dowels, pocket holes, and glue joints.", "basic chair joinery pocket holes dowels glue"),
          sampleLesson("chair-l5", "Cutting Legs and Rails", "Make consistent chair parts and dry-fit the frame.", "cutting chair legs rails woodworking"),
          sampleLesson("chair-l6", "Clamping and Squaring", "Keep the frame aligned while the joints set.", "woodworking clamping square chair frame"),
        ],
      },
      {
        id: "chair-u3",
        title: "Unit 3 Assembly",
        objective: "Assemble, sand, and finish the chair safely.",
        lessons: [
          sampleLesson("chair-l7", "Seat and Back Assembly", "Attach the seat and back support in the right order.", "wooden chair seat back assembly"),
          sampleLesson("chair-l8", "Sanding and Edge Cleanup", "Smooth edges and surfaces before finishing.", "sanding woodworking furniture edges"),
          sampleLesson("chair-l9", "Finishing and Final Checks", "Apply a finish and inspect stability before use.", "wood chair finishing final inspection"),
        ],
      },
    ],
  },
  {
    id: "seed-calculus",
    title: "Intro to Calculus",
    goal: "Understand the big ideas behind limits, derivatives, and integrals.",
    description:
      "A compact conceptual course for students who want calculus to feel less mysterious.",
    coverImageUrl: svgCover("Intro to Calculus", "#4a2f22", "Limits, change, area, motion"),
    guardrails: {
      sourceMode: "youtube_metadata",
      summaryCaveat: metadataCaveat,
      safetyCategory: "standard-education",
    },
    units: [
      {
        id: "calc-u1",
        title: "Unit 1 Limits",
        objective: "Build intuition for approaching values and continuity.",
        lessons: [
          sampleLesson("calc-l1", "What Is Calculus?", "Understand calculus as the study of change.", "calculus introduction what is calculus"),
          sampleLesson("calc-l2", "Limits as Approaches", "Interpret limits visually and numerically.", "limits introduction calculus"),
          sampleLesson("calc-l3", "Continuity and Graphs", "Identify smooth behavior and discontinuities.", "continuity graph calculus introduction"),
        ],
      },
      {
        id: "calc-u2",
        title: "Unit 2 Derivatives",
        objective: "Connect slope, rate of change, and derivatives.",
        lessons: [
          sampleLesson("calc-l4", "Derivative Intuition", "See derivatives as instant rates of change.", "derivative intuition calculus"),
          sampleLesson("calc-l5", "Power Rule Basics", "Practice a first derivative rule.", "power rule derivative basics"),
          sampleLesson("calc-l6", "Derivatives in Motion", "Apply derivatives to velocity and acceleration.", "derivatives physics motion velocity acceleration"),
        ],
      },
      {
        id: "calc-u3",
        title: "Unit 3 Integrals",
        objective: "Understand accumulation and area under curves.",
        lessons: [
          sampleLesson("calc-l7", "Integral Intuition", "Connect area, accumulation, and integrals.", "integral intuition calculus"),
          sampleLesson("calc-l8", "Antiderivatives", "Relate integrals back to derivatives.", "antiderivative basics calculus"),
          sampleLesson("calc-l9", "The Big Connection", "Preview the fundamental theorem of calculus.", "fundamental theorem of calculus intuition"),
        ],
      },
    ],
  },
];

function sampleLesson(id: string, title: string, objective: string, searchQuery: string): Lesson {
  const calculus = searchQuery.includes("calculus") || searchQuery.includes("derivative") || searchQuery.includes("integral") || searchQuery.includes("limits");
  const videoId = calculus ? "WUvTyaaNkzM" : "M7lc1UVf-VE";
  return {
    id,
    title,
    objective,
    searchQuery,
    youtube: {
      videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
      title: calculus ? "Essence of calculus, chapter 1" : "Embedded player demo video",
      channelTitle: calculus ? "3Blue1Brown" : "YouTube Developers",
      description: `Fallback source selected for: ${searchQuery}`,
      durationSeconds: calculus ? 1024 : 346,
      viewCount: null,
      likeCount: null,
      publishedAt: null,
      selectionReason: "Seeded fallback video used until a YouTube API key is configured.",
    },
    summary: `${title} introduces the main ideas needed for this part of the course. The lesson overview is generated from the learning objective and available YouTube metadata so the student has a clear preview before opening the source video.`,
    keyTakeaways: [
      "Start with the purpose of the lesson before copying steps.",
      "Watch for vocabulary that appears again in later modules.",
      "Use the quiz to check whether the concept is ready for practice.",
    ],
    quiz: [
      {
        question: `What is the main focus of "${title}"?`,
        choices: [
          objective,
          `A topic unrelated to ${title}`,
          "Only the course navigation",
          "Only the cover artwork",
        ],
        correctChoiceIndex: 0,
        explanation: "The correct answer matches the lesson objective for this module.",
      },
      {
        question: `How does "${title}" fit into the course?`,
        choices: [
          "It builds one step toward the course goal.",
          "It is unrelated to the rest of the course.",
          "It only changes the visual design of the course.",
          "It removes the need for later lessons.",
        ],
        correctChoiceIndex: 0,
        explanation: "Each lesson is designed as one step in the course sequence.",
      },
    ],
  };
}
