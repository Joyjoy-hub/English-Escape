-- English Escape: 사용자 데이터 스키마 + RLS
-- review_items.natural_expression (PostgreSQL 예약어 natural 회피)

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1) profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- 2) user_settings
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  sound_enabled boolean not null default true,
  music_enabled boolean not null default true,
  subtitles_enabled boolean not null default true,
  hint_sound_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists user_settings_set_updated_at on public.user_settings;
create trigger user_settings_set_updated_at
before update on public.user_settings
for each row execute function public.set_updated_at();

-- 3) game_saves
create table if not exists public.game_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id text not null,
  step text not null default 'intro'
    check (step in ('intro', 'learn', 'explore', 'dialogue', 'exit', 'result')),
  clues jsonb not null default '[]'::jsonb,
  unlocked_lock_ids jsonb not null default '[]'::jsonb,
  slots jsonb not null default '{"purpose":false,"duration":false,"lodging":false}'::jsonb,
  mistakes jsonb not null default '[]'::jsonb,
  hint_count int not null default 0 check (hint_count >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, mission_id)
);

create index if not exists game_saves_user_id_idx on public.game_saves (user_id);

drop trigger if exists game_saves_set_updated_at on public.game_saves;
create trigger game_saves_set_updated_at
before update on public.game_saves
for each row execute function public.set_updated_at();

-- 4) mission_completions
create table if not exists public.mission_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id text not null,
  stars smallint not null check (stars between 1 and 3),
  hint_count int not null default 0 check (hint_count >= 0),
  mistake_count int not null default 0 check (mistake_count >= 0),
  completed_at timestamptz not null default now()
);

create index if not exists mission_completions_user_id_idx
  on public.mission_completions (user_id, completed_at desc);

-- 5) review_items
create table if not exists public.review_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id text not null,
  mine text not null,
  natural_expression text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists review_items_user_pair_uidx
  on public.review_items (user_id, mine, natural_expression);

create index if not exists review_items_user_created_idx
  on public.review_items (user_id, created_at desc);

-- 가입 시 profiles + user_settings 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  insert into public.user_settings (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.game_saves enable row level security;
alter table public.mission_completions enable row level security;
alter table public.review_items enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "user_settings_select_own" on public.user_settings;
create policy "user_settings_select_own"
  on public.user_settings for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "user_settings_insert_own" on public.user_settings;
create policy "user_settings_insert_own"
  on public.user_settings for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "user_settings_update_own" on public.user_settings;
create policy "user_settings_update_own"
  on public.user_settings for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "user_settings_delete_own" on public.user_settings;
create policy "user_settings_delete_own"
  on public.user_settings for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "game_saves_select_own" on public.game_saves;
create policy "game_saves_select_own"
  on public.game_saves for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "game_saves_insert_own" on public.game_saves;
create policy "game_saves_insert_own"
  on public.game_saves for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "game_saves_update_own" on public.game_saves;
create policy "game_saves_update_own"
  on public.game_saves for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "game_saves_delete_own" on public.game_saves;
create policy "game_saves_delete_own"
  on public.game_saves for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "mission_completions_select_own" on public.mission_completions;
create policy "mission_completions_select_own"
  on public.mission_completions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "mission_completions_insert_own" on public.mission_completions;
create policy "mission_completions_insert_own"
  on public.mission_completions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "review_items_select_own" on public.review_items;
create policy "review_items_select_own"
  on public.review_items for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "review_items_insert_own" on public.review_items;
create policy "review_items_insert_own"
  on public.review_items for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "review_items_update_own" on public.review_items;
create policy "review_items_update_own"
  on public.review_items for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "review_items_delete_own" on public.review_items;
create policy "review_items_delete_own"
  on public.review_items for delete
  to authenticated
  using (auth.uid() = user_id);