create extension if not exists pg_trgm;

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null,
  goal text not null,
  description text not null,
  cover_image_url text,
  course_json jsonb not null,
  lesson_count int not null default 9,
  unit_count int not null default 3,
  safety_status text not null default 'approved',
  visibility text not null default 'public',
  source_mode text not null default 'youtube_metadata',
  created_at timestamptz default now()
);

create index if not exists courses_visibility_created_idx
  on public.courses (visibility, created_at desc);

create index if not exists courses_title_goal_idx
  on public.courses using gin ((title || ' ' || goal) gin_trgm_ops);

alter table public.courses enable row level security;

drop policy if exists "public courses are readable" on public.courses;
create policy "public courses are readable"
  on public.courses for select
  using (visibility = 'public' and safety_status = 'approved');

drop policy if exists "service role can manage courses" on public.courses;
create policy "service role can manage courses"
  on public.courses for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create table if not exists public.course_build_jobs (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'queued'
    check (status in ('queued', 'building', 'completed', 'failed')),
  outline_json jsonb not null,
  course_id uuid references public.courses(id) on delete set null,
  error text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists course_build_jobs_status_created_idx
  on public.course_build_jobs (status, created_at desc);

alter table public.course_build_jobs enable row level security;

drop policy if exists "service role can manage course build jobs" on public.course_build_jobs;
create policy "service role can manage course build jobs"
  on public.course_build_jobs for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
