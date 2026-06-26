# Coursify

Coursify turns a learning goal into a structured micro-course with an editable outline, YouTube-backed lessons, metadata-based summaries, concept checks, and generated cover art.

## Run Locally

```bash
npm install
npm run dev
```

- Web app: http://localhost:5173
- API: http://localhost:3001

The app works without YouTube or Supabase keys by using local seeded courses and fallback video metadata. The existing `.env` contains `AGNES_API_KEY`, so Agnes outline/lesson generation is enabled locally.

## Environment

Copy `.env.example` values into `.env` as needed:

```bash
AGNES_API_KEY=...
YOUTUBE_API_KEY=...
SUPABASE_URL=...
SUPABASE_SECRET_KEY=...
SUPABASE_COURSE_COVERS_BUCKET=course-covers
COURSE_BUILD_PARALLELISM=10
```

`COURSE_BUILD_PARALLELISM` controls how many lesson-level YouTube and Agnes requests can run at once during course builds. The server caps it at 10 for the MVP.

## Supabase

Run `supabase/schema.sql` in your Supabase SQL editor, then create a public storage bucket named `course-covers`. In the current Supabase dashboard, copy the `Secret key` into `SUPABASE_SECRET_KEY`; older `SUPABASE_SERVICE_ROLE_KEY` naming also works.

When Supabase variables are missing, the API falls back to an in-memory local course store. Generated courses persist only until the API restarts in that mode.

## Netlify Deployment

Netlify deploys `/api/*` through Functions. Course builds can take longer than a synchronous function request because they call Agnes, YouTube, Supabase Storage, and Supabase Database. In deployed Netlify environments, `POST /api/courses` creates a Supabase-backed build job and starts `course-build-background`, which runs the real course build in the background. The app polls `/api/course-jobs/:id` and opens the course when the job completes.

Before deploying this version, rerun `supabase/schema.sql` so the `course_build_jobs` table exists.

## Demo Flow

1. Open `/library`.
2. Open the seeded `Build a Wooden Chair` course.
3. Go to `/create`.
4. Generate an outline from a goal.
5. Edit a lesson title or YouTube query.
6. Build the course.
7. Take the concept check in the course player.

## Checks

```bash
npm run build
npm test
npm audit --omit=dev
```
