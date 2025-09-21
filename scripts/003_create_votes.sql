-- Create votes table for upvoting/downvoting discussions and replies
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('discussion', 'reply')),
  target_id uuid not null,
  vote_type text not null check (vote_type in ('upvote', 'downvote')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, target_type, target_id)
);

-- Enable RLS
alter table public.votes enable row level security;

-- RLS policies for votes
create policy "votes_select_all"
  on public.votes for select
  using (true);

create policy "votes_insert_authenticated"
  on public.votes for insert
  with check (auth.uid() = user_id);

create policy "votes_update_own"
  on public.votes for update
  using (auth.uid() = user_id);

create policy "votes_delete_own"
  on public.votes for delete
  using (auth.uid() = user_id);

-- Create chat_messages table for group discussions
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  author_id uuid not null references public.profiles(id) on delete cascade,
  topic text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.chat_messages enable row level security;

-- RLS policies for chat messages
create policy "chat_messages_select_all"
  on public.chat_messages for select
  using (true);

create policy "chat_messages_insert_authenticated"
  on public.chat_messages for insert
  with check (auth.uid() = author_id);

create policy "chat_messages_delete_own"
  on public.chat_messages for delete
  using (auth.uid() = author_id);
