-- ReelLog schema: reels table, RLS policies, and the private thumbnails bucket.
-- Run this once in the Supabase SQL editor for a fresh project (Settings > SQL Editor > New query).

-- ─────────────────────────────────────────────────────────────────────────
-- Table
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.reels (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  posted_at            timestamptz not null default now(),
  content_type         text not null default 'Reel'
                         check (content_type in ('Reel','Photo post','Carousel','Story','Other')),
  niche                text,
  format               text not null default 'Other'
                         check (format in (
                           'Talking-head','Tutorial / how-to','Storytime','Meme / relatable',
                           'Trend or audio-led','Transition','Voiceover / narration','POV','Other'
                         )),
  hook                 text not null default 'None / other'
                         check (hook in (
                           'Question','Bold claim','Pattern interrupt','Text-on-screen','POV opener','None / other'
                         )),
  length_sec           integer,
  trending_audio       boolean not null default false,
  views_12h            integer,
  views_24h            integer,
  views_48h            integer,
  views_72h            integer,
  reach                integer,
  avg_watch_time_sec   numeric,
  likes                integer,
  comments             integer,
  shares               integer,
  saves                integer,
  external_hook_score  numeric,
  thumbnail_url        text,
  notes                text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index if not exists reels_user_id_idx on public.reels(user_id);
create index if not exists reels_posted_at_idx on public.reels(posted_at desc);

-- Keep updated_at current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reels_set_updated_at on public.reels;
create trigger reels_set_updated_at
  before update on public.reels
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- Row Level Security — every row scoped to auth.uid(), multi-user-ready
-- ─────────────────────────────────────────────────────────────────────────
alter table public.reels enable row level security;

drop policy if exists "Users can view their own reels" on public.reels;
create policy "Users can view their own reels"
  on public.reels for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own reels" on public.reels;
create policy "Users can insert their own reels"
  on public.reels for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own reels" on public.reels;
create policy "Users can update their own reels"
  on public.reels for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own reels" on public.reels;
create policy "Users can delete their own reels"
  on public.reels for delete
  using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────────────
-- Storage — private `thumbnails` bucket, path pattern {user_id}/{reel_id}.jpg
-- ─────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('thumbnails', 'thumbnails', false)
on conflict (id) do nothing;

drop policy if exists "Users can view their own thumbnails" on storage.objects;
create policy "Users can view their own thumbnails"
  on storage.objects for select
  using (bucket_id = 'thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can upload their own thumbnails" on storage.objects;
create policy "Users can upload their own thumbnails"
  on storage.objects for insert
  with check (bucket_id = 'thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can replace their own thumbnails" on storage.objects;
create policy "Users can replace their own thumbnails"
  on storage.objects for update
  using (bucket_id = 'thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can delete their own thumbnails" on storage.objects;
create policy "Users can delete their own thumbnails"
  on storage.objects for delete
  using (bucket_id = 'thumbnails' and (storage.foldername(name))[1] = auth.uid()::text);
