-- =====================================================================
--  A❤️B Vibe — complete Supabase backend
--  Paste this whole file into: Supabase Dashboard → SQL Editor → Run.
--  It is idempotent: safe to run again on a project that already has
--  some of these tables (it only adds what is missing).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------

create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text unique,
  full_name   text,
  bio         text,
  avatar_url  text,
  created_at  timestamptz not null default now()
);
alter table public.profiles add column if not exists username   text;
alter table public.profiles add column if not exists full_name  text;
alter table public.profiles add column if not exists bio        text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists created_at timestamptz not null default now();

create table if not exists public.posts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  caption         text default '',
  image_url       text,
  media_type      text,
  location        text,
  likes_count     integer not null default 0,
  comments_count  integer not null default 0,
  created_at      timestamptz not null default now()
);
alter table public.posts add column if not exists caption        text default '';
alter table public.posts add column if not exists image_url      text;
alter table public.posts add column if not exists media_type     text;
alter table public.posts add column if not exists location       text;
alter table public.posts add column if not exists likes_count    integer not null default 0;
alter table public.posts add column if not exists comments_count integer not null default 0;

create table if not exists public.post_likes (
  post_id     uuid not null references public.posts(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.comments (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.posts(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  parent_id   uuid references public.comments(id) on delete cascade,
  content     text not null check (char_length(content) between 1 and 2000),
  created_at  timestamptz not null default now()
);
alter table public.comments add column if not exists parent_id uuid references public.comments(id) on delete cascade;

create table if not exists public.stories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  media_url   text not null,
  media_type  text not null default 'image',
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default (now() + interval '24 hours')
);
alter table public.stories add column if not exists expires_at timestamptz not null default (now() + interval '24 hours');

create table if not exists public.follows (
  follower_id   uuid not null references public.profiles(id) on delete cascade,
  following_id  uuid not null references public.profiles(id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.notifications (
  id            uuid primary key default gen_random_uuid(),
  recipient_id  uuid not null references public.profiles(id) on delete cascade,
  actor_id      uuid not null references public.profiles(id) on delete cascade,
  type          text not null check (type in ('like', 'comment', 'follow')),
  post_id       uuid references public.posts(id) on delete cascade,
  is_read       boolean not null default false,
  created_at    timestamptz not null default now()
);

create table if not exists public.direct_messages (
  id            uuid primary key default gen_random_uuid(),
  sender_id     uuid not null references public.profiles(id) on delete cascade,
  receiver_id   uuid not null references public.profiles(id) on delete cascade,
  content       text not null,
  message_type  text not null default 'text',
  is_read       boolean not null default false,
  created_at    timestamptz not null default now()
);
alter table public.direct_messages add column if not exists message_type text not null default 'text';
alter table public.direct_messages add column if not exists is_read      boolean not null default false;

create table if not exists public.message_reactions (
  id          uuid primary key default gen_random_uuid(),
  message_id  uuid not null references public.direct_messages(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  emoji       text not null,
  created_at  timestamptz not null default now(),
  unique (message_id, user_id)
);

-- ---------------------------------------------------------------------
-- 2. INDEXES
-- ---------------------------------------------------------------------

create index if not exists posts_created_idx          on public.posts (created_at desc);
create index if not exists posts_user_idx             on public.posts (user_id, created_at desc);
create index if not exists comments_post_idx          on public.comments (post_id, created_at);
create index if not exists stories_expires_idx        on public.stories (expires_at);
create index if not exists follows_following_idx      on public.follows (following_id);
create index if not exists notifications_inbox_idx    on public.notifications (recipient_id, created_at desc);
create index if not exists dm_pair_idx                on public.direct_messages (sender_id, receiver_id, created_at);
create index if not exists dm_receiver_idx            on public.direct_messages (receiver_id, is_read);
create index if not exists reactions_message_idx      on public.message_reactions (message_id);

-- ---------------------------------------------------------------------
-- 3. TRIGGERS
-- ---------------------------------------------------------------------

-- 3a. Create a profile automatically for every new auth user.
--     Duplicate usernames never break sign-up: a number is appended.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base       text;
  candidate  text;
  n          integer := 0;
begin
  base := lower(regexp_replace(
            coalesce(nullif(new.raw_user_meta_data->>'username', ''),
                     split_part(coalesce(new.email, ''), '@', 1)),
            '[^a-zA-Z0-9_.]', '', 'g'));
  if base is null or base = '' then
    base := 'user';
  end if;

  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    n := n + 1;
    candidate := base || n::text;
  end loop;

  insert into public.profiles (id, username, full_name)
  values (new.id, candidate, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill: give profiles to users who signed up before this trigger existed.
insert into public.profiles (id, username, full_name)
select u.id,
       'user' || substr(replace(u.id::text, '-', ''), 1, 8),
       coalesce(u.raw_user_meta_data->>'full_name', '')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;

-- 3b. Keep posts.likes_count in sync.
create or replace function public.sync_likes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set likes_count = likes_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set likes_count = greatest(likes_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;

drop trigger if exists post_likes_count_trg on public.post_likes;
create trigger post_likes_count_trg
  after insert or delete on public.post_likes
  for each row execute function public.sync_likes_count();

-- 3c. Keep posts.comments_count in sync (comments + replies).
create or replace function public.sync_comments_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comments_count = comments_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set comments_count = greatest(comments_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;

drop trigger if exists comments_count_trg on public.comments;
create trigger comments_count_trg
  after insert or delete on public.comments
  for each row execute function public.sync_comments_count();

-- Recount once so existing data is correct.
update public.posts p set
  likes_count    = (select count(*) from public.post_likes l where l.post_id = p.id),
  comments_count = (select count(*) from public.comments c where c.post_id = p.id);

-- ---------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------

alter table public.profiles           enable row level security;
alter table public.posts              enable row level security;
alter table public.post_likes         enable row level security;
alter table public.comments           enable row level security;
alter table public.stories            enable row level security;
alter table public.follows            enable row level security;
alter table public.notifications      enable row level security;
alter table public.direct_messages    enable row level security;
alter table public.message_reactions  enable row level security;

-- profiles
drop policy if exists "profiles readable"      on public.profiles;
drop policy if exists "profiles insert own"    on public.profiles;
drop policy if exists "profiles update own"    on public.profiles;
create policy "profiles readable"   on public.profiles for select to authenticated using (true);
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- posts
drop policy if exists "posts readable"     on public.posts;
drop policy if exists "posts insert own"   on public.posts;
drop policy if exists "posts update own"   on public.posts;
drop policy if exists "posts delete own"   on public.posts;
create policy "posts readable"   on public.posts for select to authenticated using (true);
create policy "posts insert own" on public.posts for insert to authenticated with check (user_id = auth.uid());
create policy "posts update own" on public.posts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "posts delete own" on public.posts for delete to authenticated using (user_id = auth.uid());

-- post_likes
drop policy if exists "likes readable"    on public.post_likes;
drop policy if exists "likes insert own"  on public.post_likes;
drop policy if exists "likes delete own"  on public.post_likes;
create policy "likes readable"   on public.post_likes for select to authenticated using (true);
create policy "likes insert own" on public.post_likes for insert to authenticated with check (user_id = auth.uid());
create policy "likes delete own" on public.post_likes for delete to authenticated using (user_id = auth.uid());

-- comments
drop policy if exists "comments readable"    on public.comments;
drop policy if exists "comments insert own"  on public.comments;
drop policy if exists "comments delete own"  on public.comments;
create policy "comments readable"   on public.comments for select to authenticated using (true);
create policy "comments insert own" on public.comments for insert to authenticated with check (user_id = auth.uid());
create policy "comments delete own" on public.comments for delete to authenticated using (user_id = auth.uid());

-- stories
drop policy if exists "stories readable"    on public.stories;
drop policy if exists "stories insert own"  on public.stories;
drop policy if exists "stories delete own"  on public.stories;
create policy "stories readable"   on public.stories for select to authenticated using (true);
create policy "stories insert own" on public.stories for insert to authenticated with check (user_id = auth.uid());
create policy "stories delete own" on public.stories for delete to authenticated using (user_id = auth.uid());

-- follows
drop policy if exists "follows readable"    on public.follows;
drop policy if exists "follows insert own"  on public.follows;
drop policy if exists "follows delete own"  on public.follows;
create policy "follows readable"   on public.follows for select to authenticated using (true);
create policy "follows insert own" on public.follows for insert to authenticated with check (follower_id = auth.uid());
create policy "follows delete own" on public.follows for delete to authenticated using (follower_id = auth.uid());

-- notifications
drop policy if exists "notifications read own"    on public.notifications;
drop policy if exists "notifications insert actor" on public.notifications;
drop policy if exists "notifications update own"  on public.notifications;
drop policy if exists "notifications delete own"  on public.notifications;
create policy "notifications read own"     on public.notifications for select to authenticated using (recipient_id = auth.uid());
create policy "notifications insert actor" on public.notifications for insert to authenticated with check (actor_id = auth.uid());
create policy "notifications update own"   on public.notifications for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
create policy "notifications delete own"   on public.notifications for delete to authenticated using (recipient_id = auth.uid());

-- direct_messages (only the two people in a conversation can see it)
drop policy if exists "dm read participants"  on public.direct_messages;
drop policy if exists "dm insert sender"      on public.direct_messages;
drop policy if exists "dm mark read receiver" on public.direct_messages;
drop policy if exists "dm delete sender"      on public.direct_messages;
create policy "dm read participants"  on public.direct_messages for select to authenticated using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "dm insert sender"      on public.direct_messages for insert to authenticated with check (sender_id = auth.uid());
create policy "dm mark read receiver" on public.direct_messages for update to authenticated using (receiver_id = auth.uid()) with check (receiver_id = auth.uid());
create policy "dm delete sender"      on public.direct_messages for delete to authenticated using (sender_id = auth.uid());

-- The receiver may only flip is_read, never edit the message itself.
revoke update on public.direct_messages from authenticated;
grant  update (is_read) on public.direct_messages to authenticated;

-- message_reactions
drop policy if exists "reactions read participants"   on public.message_reactions;
drop policy if exists "reactions insert participants" on public.message_reactions;
drop policy if exists "reactions delete own"          on public.message_reactions;
create policy "reactions read participants" on public.message_reactions for select to authenticated
  using (exists (select 1 from public.direct_messages m
                 where m.id = message_id and (m.sender_id = auth.uid() or m.receiver_id = auth.uid())));
create policy "reactions insert participants" on public.message_reactions for insert to authenticated
  with check (user_id = auth.uid()
              and exists (select 1 from public.direct_messages m
                          where m.id = message_id and (m.sender_id = auth.uid() or m.receiver_id = auth.uid())));
create policy "reactions delete own" on public.message_reactions for delete to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- 5. STORAGE BUCKETS (public read, owner-only write into own folder)
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit)
values
  ('post-media',     'post-media',     true, 52428800),
  ('stories',        'stories',        true, 52428800),
  ('chat-images',    'chat-images',    true, 10485760),
  ('voice-messages', 'voice-messages', true, 10485760),
  ('avatars',        'avatars',        true,  5242880)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit;

drop policy if exists "vibe upload own folder" on storage.objects;
drop policy if exists "vibe update own folder" on storage.objects;
drop policy if exists "vibe delete own folder" on storage.objects;

create policy "vibe upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id in ('post-media','stories','chat-images','voice-messages','avatars')
              and (storage.foldername(name))[1] = auth.uid()::text);

create policy "vibe update own folder" on storage.objects for update to authenticated
  using (bucket_id in ('post-media','stories','chat-images','voice-messages','avatars')
         and (storage.foldername(name))[1] = auth.uid()::text);

create policy "vibe delete own folder" on storage.objects for delete to authenticated
  using (bucket_id in ('post-media','stories','chat-images','voice-messages','avatars')
         and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------
-- 6. REALTIME (live messages, notifications, posts, like counts)
-- ---------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array['direct_messages', 'notifications', 'posts', 'message_reactions']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end
$$;

-- Done ✅
