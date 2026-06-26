import { env, hasYoutube } from "./env.js";
import type { VideoCandidateInput } from "./schemas.js";

type SearchItem = {
  id?: { videoId?: string };
};

type VideoItem = {
  id: string;
  snippet?: {
    title?: string;
    channelTitle?: string;
    description?: string;
    publishedAt?: string;
  };
  contentDetails?: { duration?: string; caption?: string };
  statistics?: { viewCount?: string; likeCount?: string };
  status?: { embeddable?: boolean };
};

export async function searchVideos(query: string): Promise<VideoCandidateInput[]> {
  if (!hasYoutube) return fallbackCandidates(query, "No YouTube API key is configured.");

  try {
    const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
    searchUrl.searchParams.set("key", env.youtubeApiKey);
    searchUrl.searchParams.set("part", "id");
    searchUrl.searchParams.set("q", query);
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("maxResults", "8");
    searchUrl.searchParams.set("safeSearch", "strict");
    searchUrl.searchParams.set("videoEmbeddable", "true");
    searchUrl.searchParams.set("videoCaption", "closedCaption");
    searchUrl.searchParams.set("relevanceLanguage", "en");

    const searchResponse = await fetch(searchUrl, { signal: AbortSignal.timeout(15_000) });
    if (!searchResponse.ok) return fallbackCandidates(query, "YouTube search quota or API request failed.");

    const searchData = (await searchResponse.json()) as { items?: SearchItem[] };
    const ids = (searchData.items ?? [])
      .map((item) => item.id?.videoId)
      .filter((id): id is string => Boolean(id))
      .slice(0, 8);

    if (ids.length === 0) return fallbackCandidates(query, "No captioned YouTube search results were available.");

    const detailsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
    detailsUrl.searchParams.set("key", env.youtubeApiKey);
    detailsUrl.searchParams.set("part", "snippet,contentDetails,statistics,status");
    detailsUrl.searchParams.set("id", ids.join(","));

    const detailsResponse = await fetch(detailsUrl, { signal: AbortSignal.timeout(15_000) });
    if (!detailsResponse.ok) return fallbackCandidates(query, "YouTube video details request failed.");

    const detailsData = (await detailsResponse.json()) as { items?: VideoItem[] };
    const candidates = (detailsData.items ?? []).map((item) => ({
      videoId: item.id,
      title: item.snippet?.title ?? "Untitled video",
      channelTitle: item.snippet?.channelTitle ?? "Unknown channel",
      description: item.snippet?.description ?? "",
      durationSeconds: parseDuration(item.contentDetails?.duration),
      viewCount: item.statistics?.viewCount ? Number(item.statistics.viewCount) : null,
      likeCount: item.statistics?.likeCount ? Number(item.statistics.likeCount) : null,
      publishedAt: item.snippet?.publishedAt ?? null,
      captionAvailable: item.contentDetails?.caption === "true",
      embeddable: item.status?.embeddable ?? true,
    }));

    return candidates.length > 0
      ? candidates
      : fallbackCandidates(query, "YouTube returned no usable video details.");
  } catch {
    return fallbackCandidates(query, "YouTube search failed before a video could be selected.");
  }
}

export function selectCandidate(query: string, candidates: VideoCandidateInput[]) {
  return [...candidates].sort((a, b) => scoreCandidate(query, b) - scoreCandidate(query, a))[0];
}

function scoreCandidate(query: string, candidate: VideoCandidateInput) {
  const haystack = `${candidate.title} ${candidate.description}`.toLowerCase();
  const words = query.toLowerCase().split(/\W+/).filter((word) => word.length > 3);
  const semanticScore = words.reduce((sum, word) => sum + (haystack.includes(word) ? 2 : 0), 0);
  const duration = candidate.durationSeconds ?? 0;
  const durationScore = duration >= 240 && duration <= 2100 ? 4 : duration > 0 ? 1 : 0;
  const viewScore = candidate.viewCount ? Math.min(5, Math.log10(candidate.viewCount + 1)) : 1;
  const likeScore =
    candidate.likeCount && candidate.viewCount
      ? Math.min(4, (candidate.likeCount / Math.max(candidate.viewCount, 1)) * 100)
      : 1;
  const captionScore = candidate.captionAvailable ? 5 : 0;
  const genericPenalty = /youtube developers|embedded web player|google developers/i.test(
    `${candidate.title} ${candidate.channelTitle}`,
  )
    ? -25
    : 0;
  return (
    semanticScore +
    durationScore +
    viewScore +
    likeScore +
    captionScore +
    genericPenalty +
    (candidate.embeddable === false ? -10 : 0)
  );
}

function fallbackCandidates(query: string, fallbackReason: string): VideoCandidateInput[] {
  const curated = curatedFallbackCandidates(query, fallbackReason);
  if (curated.length) return curated;

  const calculus = /calculus|limits?|derivative|integral|physics|math/i.test(query);
  const videoId = calculus ? "WUvTyaaNkzM" : "GxsN6hm3JvU";
  return [
    {
      videoId,
      title: calculus ? "Essence of calculus, chapter 1" : "How to Make a Chair - Part 1 | Woodworking",
      channelTitle: calculus ? "3Blue1Brown" : "SIKANA English",
      description: `Curated fallback source for ${query}. ${fallbackReason}`,
      durationSeconds: calculus ? 1024 : 1254,
      viewCount: null,
      likeCount: null,
      publishedAt: null,
      captionAvailable: false,
      embeddable: true,
      fallbackReason,
    },
  ];
}

function curatedFallbackCandidates(query: string, fallbackReason: string): VideoCandidateInput[] {
  const lower = query.toLowerCase();
  if (/drill|hole|angle|angled|jig|joinery|leg/.test(lower)) {
    return [
      curatedVideo(
        "PWcACkNqXek",
        "How To Accurately Drill Angled Holes For Joinery // Woodworking How To // Angled Joinery",
        "3x3Custom - Tamar",
        "A focused woodworking tutorial on accurately drilling angled holes for joinery.",
        438,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "D9aVu00GXc8",
        "the only drilling jig you need",
        "dustin penner",
        "A chairmaking-focused drilling jig walkthrough for compound angles.",
        545,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "6C9_ID2CKGM",
        "fb11. Boring the Holes in the Seat for the Legs",
        "Curtis Buchanan",
        "A chairmaking lesson on boring leg holes in a seat blank.",
        411,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/lumber|grain|hardwood|softwood|wood selection|board selection/.test(lower)) {
    return [
      curatedVideo(
        "8hYWU5PMi64",
        "How to Choose Lumber for Woodworking",
        "Wood and Shop",
        "A beginner-friendly guide to choosing lumber for woodworking projects.",
        704,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "m2m6v581PZs",
        "How To Select The Best Grain From Your Lumber",
        "WOOD magazine",
        "A focused lesson on choosing grain patterns for woodworking parts.",
        611,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/table saw|rip|ripping|crosscut|crosscutting|cut list|cutting/.test(lower)) {
    return [
      curatedVideo(
        "SkHSrz4k2sE",
        "How to Use a Table Saw for Beginners (Start Here)",
        "Training Hands Academy",
        "A beginner table saw lesson covering safe setup and first cuts.",
        776,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "QKBI6eWCVLM",
        "Table Saw Basics: The Ultimate Beginner's Guide",
        "Shopfix",
        "A broader table saw guide for safe and accurate woodworking cuts.",
        2641,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/mortise|tenon|joint|joinery/.test(lower)) {
    return [
      curatedVideo(
        "aBodzmUGtdw",
        "How to make a Mortise and Tenon Joint - The Three Joints",
        "Paul Sellers",
        "A captioned mortise-and-tenon lesson from a woodworking instructor.",
        1796,
        true,
        fallbackReason,
      ),
      curatedVideo(
        "bm36OJTL08I",
        "How to Make Simple Mortise & Tenon Joints",
        "Newton Makes",
        "A concise walkthrough of simple mortise-and-tenon joinery.",
        125,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/sand|sanding|grit|surface prep|surface preparation/.test(lower)) {
    return [
      curatedVideo(
        "KiE4Pk_gu50",
        "Sanding Technique and Grits - 2 Minute Tuesday",
        "Jonathan Katz-Moses",
        "A concise explanation of sanding technique and grit selection.",
        199,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "phl1qp9nT-U",
        "Sanding Basics: Grit Progression Lesson Two",
        "Sam Beauford Woodworking Institute",
        "A focused sanding grit progression lesson.",
        275,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/finish|finishing|polyurethane|oil|danish oil|varnish|stain/.test(lower)) {
    return [
      curatedVideo(
        "07tEoVUlAWQ",
        "How to Apply Polyurethane to Wood | Easy Guide to Finishing Wood with Polyurethane",
        "Angela Marie Made",
        "A practical polyurethane application tutorial for wood projects.",
        474,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "SWLm-3_iogw",
        "The only finish woodworkers need",
        "Lincoln St. Woodworks",
        "A popular woodworking finish walkthrough using oil-based finishes.",
        768,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "oFwWrAq47io",
        "Wood Finishes - A Quick Guide",
        "Rag 'n' Bone Brown",
        "A comparison of common wood finishes including varnish, oil, lacquer, and polyurethane.",
        419,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/glue|glue-up|clamp|clamping|dry fit|dry fitting|assembly/.test(lower)) {
    return [
      curatedVideo(
        "nJxSmn2M5Z8",
        "Windsor Stool Drilling and Glue Up",
        "WoodworkersJournal",
        "A woodworking glue-up lesson involving chair/stool parts and alignment.",
        793,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "GxsN6hm3JvU",
        "How to Make a Chair - Part 1 | Woodworking",
        "SIKANA English",
        "A step-by-step woodworking lesson for chair assembly basics.",
        1254,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/ergonomic|ergonomics|dimension|anthropometry|comfort|chair design/.test(lower)) {
    return [
      curatedVideo(
        "92-Q6AzXm9E",
        "Ergonomics in Furniture: Principles, Human Anthropometry, Comfort, Adjustability, Materials",
        "Skye's Studio",
        "A furniture ergonomics lesson covering anthropometry, comfort, and chair design principles.",
        1159,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "HVAMCVPf1Zk",
        "How to Make a Kneeling Chair | Woodworking Project",
        "Timber Biscuit Woodworks",
        "A captioned woodworking project for an ergonomic chair form.",
        666,
        true,
        fallbackReason,
      ),
    ];
  }

  if (/chair|wood|woodwork|furniture|seat|back leg|rear leg/.test(lower)) {
    return [
      curatedVideo(
        "GxsN6hm3JvU",
        "How to Make a Chair - Part 1 | Woodworking",
        "SIKANA English",
        "A step-by-step woodworking lesson for making a wooden chair.",
        1254,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "Y6ygA15K5bY",
        "Building wooden chairs",
        "MatthiasWandel",
        "A practical wooden chair build showing real construction decisions.",
        639,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "3etXX3hI_18",
        "DIY Dining Chairs - Simplified Build Process!",
        "ToolMetrix",
        "A simplified dining chair build process suitable for learners.",
        1040,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/python|matplotlib|seaborn|plotly|visuali[sz]ation|chart|graph|dashboard/.test(lower)) {
    return [
      curatedVideo(
        "f6APC9X8yIM",
        "Plotting with Matplotlib; Telling Static, Animated, & Interactive Stories",
        "PyData",
        "A PyData tutorial on practical charting and visual storytelling with Matplotlib.",
        3530,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "KvZ2KSxlWBY",
        "Data Visualization and Exploration with Python",
        "PyData",
        "A Python data visualization talk covering exploratory workflows and visual analysis.",
        6672,
        false,
        fallbackReason,
      ),
    ];
  }

  if (/presentation|public speaking|seminar|speech|slides/.test(lower)) {
    return [
      curatedVideo(
        "Ze3IiHsHuIA",
        "What is an effective academic presentation?",
        "PolyU ELC",
        "A captioned academic presentation lesson on structure and delivery.",
        534,
        true,
        fallbackReason,
      ),
      curatedVideo(
        "MT2q1YKZQPE",
        "The Secret to Great Public Speaking (No, It's Not Confidence)",
        "TEDx Talks",
        "A captioned public speaking talk on connection and delivery.",
        499,
        true,
        fallbackReason,
      ),
    ];
  }

  if (/research|citation|apa|harvard|paper|academic writing|thesis/.test(lower)) {
    return [
      curatedVideo(
        "PSO7A1ybjRE",
        "How To Write A Research Paper In 3 EASY Steps",
        "Grad Coach",
        "A research paper walkthrough with planning, examples, and structure.",
        811,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "RWZCXPoBo-k",
        "In-Text Citations Made Easy: APA 7th Edition Format",
        "Smart Student",
        "A citation-focused lesson for academic writing.",
        982,
        false,
        fallbackReason,
      ),
      curatedVideo(
        "QybE6NgsriM",
        "Citations for Academic Presentations",
        "PolyU ELC",
        "A captioned lesson on citation use in academic presentations.",
        321,
        true,
        fallbackReason,
      ),
    ];
  }

  return [];
}

function curatedVideo(
  videoId: string,
  title: string,
  channelTitle: string,
  description: string,
  durationSeconds: number,
  captionAvailable: boolean,
  fallbackReason: string,
): VideoCandidateInput {
  return {
    videoId,
    title,
    channelTitle,
    description: `${description} ${fallbackReason}`,
    durationSeconds,
    viewCount: null,
    likeCount: null,
    publishedAt: null,
    captionAvailable,
    embeddable: true,
    fallbackReason,
  };
}

function parseDuration(value?: string) {
  if (!value) return null;
  const match = value.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return null;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}
