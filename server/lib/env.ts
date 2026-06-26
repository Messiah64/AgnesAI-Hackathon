import "dotenv/config";

type NetlifyGlobal = {
  Netlify?: {
    env?: {
      get?: (key: string) => string | undefined;
    };
  };
};

function readEnv(key: string, fallback = "") {
  const netlifyValue = (globalThis as NetlifyGlobal).Netlify?.env?.get?.(key);
  return netlifyValue ?? process.env[key] ?? fallback;
}

export const env = {
  port: Number(readEnv("API_PORT", "3001")),
  agnesApiKey: readEnv("AGNES_API_KEY"),
  agnesEndpoint:
    readEnv("AGNES_ENDPOINT") || "https://apihub.agnes-ai.com/v1/chat/completions",
  agnesImageEndpoint:
    readEnv("AGNES_IMAGE_ENDPOINT") || "https://apihub.agnes-ai.com/v1/images/generations",
  youtubeApiKey: readEnv("YOUTUBE_API_KEY"),
  supabaseUrl: readEnv("SUPABASE_URL"),
  supabaseAnonKey:
    readEnv("SUPABASE_ANON_KEY") || readEnv("SUPABASE_PUBLISHABLE_KEY"),
  supabaseServiceRoleKey:
    readEnv("SUPABASE_SERVICE_ROLE_KEY") || readEnv("SUPABASE_SECRET_KEY"),
  coverBucket: readEnv("SUPABASE_COURSE_COVERS_BUCKET", "course-covers"),
  courseBuildParallelism: boundedNumber(readEnv("COURSE_BUILD_PARALLELISM"), 10, 1, 10),
  useBackgroundBuilds:
    readEnv("COURSE_BUILD_MODE") === "background" || readEnv("NETLIFY") === "true",
};

export const hasAgnes = Boolean(env.agnesApiKey);
export const hasYoutube = Boolean(env.youtubeApiKey);
export const hasSupabase = Boolean(
  env.supabaseUrl && env.supabaseServiceRoleKey,
);

function boundedNumber(value: string | undefined, fallback: number, min: number, max: number) {
  const parsed = Number(value ?? fallback);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}
