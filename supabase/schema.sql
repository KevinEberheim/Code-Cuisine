-- Code a Cuisine: complete database schema
-- Run on an empty Supabase project (SQL Editor). Do not run again on an existing database.

-- ---------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------

create table recipes (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null,
  created_at timestamptz not null default now(),
  title text not null,
  cooking_time_min int not null,
  time_category text not null,
  cuisine text not null,
  diet text not null,
  portions int not null,
  helpers int not null,
  language text not null default 'en',
  used_ingredients jsonb not null,
  extra_ingredients jsonb not null default '[]',
  steps jsonb not null,
  nutrition jsonb not null,
  likes int not null default 0
);

create index recipes_batch_id_idx on recipes (batch_id);
create index recipes_cuisine_created_idx on recipes (cuisine, created_at desc);
create index recipes_likes_idx on recipes (likes desc, created_at desc);

-- Daily quota per ip (system wide limit is the sum of one day)
create table quota_usage (
  ip text not null,
  day date not null default current_date,
  count int not null default 0,
  primary key (ip, day)
);

-- Per-minute rate limit per scope ('generate' or 'like') and ip
create table rate_usage (
  scope text not null default 'generate',
  ip text not null,
  minute timestamptz not null,
  count int not null default 0,
  primary key (scope, ip, minute)
);

-- ---------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------

alter table recipes enable row level security;
alter table quota_usage enable row level security;
alter table rate_usage enable row level security;

-- The library is public: anyone may read recipes. Writing is only possible
-- through the service role (n8n) and the functions below.
create policy "recipes are public to read"
  on recipes for select using (true);

-- ---------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------

grant usage on schema public to service_role;
grant all on table public.recipes to service_role;
grant all on table public.quota_usage to service_role;
grant all on table public.rate_usage to service_role;

grant select on table public.recipes to anon;

-- ---------------------------------------------------------------
-- Daily quota: 3 per ip, 12 in total per day (limits are passed by n8n)
-- ---------------------------------------------------------------

create or replace function public.consume_quota(p_ip text, p_ip_limit int, p_total_limit int)
returns jsonb
language plpgsql
security definer
as $$
declare
  total_today int;
  ip_today int;
begin
  lock table quota_usage in share row exclusive mode;
  select coalesce(sum(count), 0) into total_today from quota_usage where day = current_date;
  select coalesce(count, 0) into ip_today from quota_usage where ip = p_ip and day = current_date;

  if total_today >= p_total_limit then
    return jsonb_build_object('allowed', false, 'reason', 'total');
  end if;
  if ip_today >= p_ip_limit then
    return jsonb_build_object('allowed', false, 'reason', 'ip');
  end if;

  insert into quota_usage (ip, day, count) values (p_ip, current_date, 1)
  on conflict (ip, day) do update set count = quota_usage.count + 1;
  return jsonb_build_object('allowed', true, 'reason', null);
end;
$$;

revoke all on function public.consume_quota(text, int, int) from public, anon, authenticated;
grant execute on function public.consume_quota(text, int, int) to service_role;

-- ---------------------------------------------------------------
-- Per-minute rate limit per scope
-- ---------------------------------------------------------------

create or replace function public.consume_rate(
  p_ip text, p_ip_limit int, p_total_limit int, p_scope text default 'generate'
)
returns jsonb
language plpgsql
security definer
as $$
declare
  now_min timestamptz := date_trunc('minute', now());
  total_now int;
  ip_now int;
begin
  lock table rate_usage in share row exclusive mode;
  delete from rate_usage where minute < now() - interval '1 hour';
  select coalesce(sum(count), 0) into total_now
    from rate_usage where scope = p_scope and minute = now_min;
  select coalesce(count, 0) into ip_now
    from rate_usage where scope = p_scope and ip = p_ip and minute = now_min;

  if total_now >= p_total_limit then
    return jsonb_build_object('allowed', false, 'reason', 'total');
  end if;
  if ip_now >= p_ip_limit then
    return jsonb_build_object('allowed', false, 'reason', 'ip');
  end if;

  insert into rate_usage (scope, ip, minute, count) values (p_scope, p_ip, now_min, 1)
  on conflict (scope, ip, minute) do update set count = rate_usage.count + 1;
  return jsonb_build_object('allowed', true, 'reason', null);
end;
$$;

revoke all on function public.consume_rate(text, int, int, text) from public, anon, authenticated;
grant execute on function public.consume_rate(text, int, int, text) to service_role;

-- ---------------------------------------------------------------
-- Likes: raises or lowers the counter by one, never below 0
-- ---------------------------------------------------------------

create or replace function public.change_likes(p_id uuid, p_delta int)
returns jsonb
language plpgsql
security definer
as $$
declare
  new_likes int;
begin
  update recipes
    set likes = greatest(0, likes + least(1, greatest(-1, p_delta)))
    where id = p_id
    returning likes into new_likes;
  if not found then
    return jsonb_build_object('found', false, 'likes', null);
  end if;
  return jsonb_build_object('found', true, 'likes', new_likes);
end;
$$;

revoke all on function public.change_likes(uuid, int) from public, anon, authenticated;
grant execute on function public.change_likes(uuid, int) to service_role;