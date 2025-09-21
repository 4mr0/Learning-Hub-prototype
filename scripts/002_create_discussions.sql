-- Create discussions table for forum-style discussions
create table if not exists public.discussions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  author_id uuid not null references public.profiles(id) on delete cascade,
  topic text not null,
  upvotes integer default 0,
  downvotes integer default 0,
  reply_count integer default 0,
  is_pinned boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.discussions enable row level security;

-- RLS policies for discussions
create policy "discussions_select_all"
  on public.discussions for select
  using (true);

create policy "discussions_insert_authenticated"
  on public.discussions for insert
  with check (auth.uid() = author_id);

create policy "discussions_update_own"
  on public.discussions for update
  using (auth.uid() = author_id);

create policy "discussions_delete_own"
  on public.discussions for delete
  using (auth.uid() = author_id);

-- Create discussion_replies table
create table if not exists public.discussion_replies (
  id uuid primary key default gen_random_uuid(),
  discussion_id uuid not null references public.discussions(id) on delete cascade,
  content text not null,
  author_id uuid not null references public.profiles(id) on delete cascade,
  upvotes integer default 0,
  downvotes integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.discussion_replies enable row level security;

-- RLS policies for discussion replies
create policy "discussion_replies_select_all"
  on public.discussion_replies for select
  using (true);

create policy "discussion_replies_insert_authenticated"
  on public.discussion_replies for insert
  with check (auth.uid() = author_id);

create policy "discussion_replies_update_own"
  on public.discussion_replies for update
  using (auth.uid() = author_id);

create policy "discussion_replies_delete_own"
  on public.discussion_replies for delete
  using (auth.uid() = author_id);
