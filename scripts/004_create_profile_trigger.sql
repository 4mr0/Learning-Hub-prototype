-- Auto-create a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, bio)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'bio', null)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Function to update follower counts
create or replace function public.update_follower_counts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    -- Increment following count for follower
    update public.profiles 
    set following_count = following_count + 1 
    where id = NEW.follower_id;
    
    -- Increment follower count for followed user
    update public.profiles 
    set follower_count = follower_count + 1 
    where id = NEW.following_id;
    
    return NEW;
  elsif TG_OP = 'DELETE' then
    -- Decrement following count for follower
    update public.profiles 
    set following_count = following_count - 1 
    where id = OLD.follower_id;
    
    -- Decrement follower count for followed user
    update public.profiles 
    set follower_count = follower_count - 1 
    where id = OLD.following_id;
    
    return OLD;
  end if;
  
  return null;
end;
$$;

drop trigger if exists on_follow_change on public.follows;

create trigger on_follow_change
  after insert or delete on public.follows
  for each row
  execute function public.update_follower_counts();
