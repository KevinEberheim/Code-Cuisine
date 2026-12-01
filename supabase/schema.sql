-- Tables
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

create table quota_usage (
  ip text not null,
  day date not null default current_date,
  count int not null default 0,
  primary key (ip, day)
);

create table rate_usage (
  ip text not null,
  minute timestamptz not null,
  count int not null default 0,
  primary key (ip, minute)
);

-- Row level security
alter table recipes enable row level security;
alter table quota_usage enable row level security;
alter table rate_usage enable row level security;

create policy "recipes are public to read"
  on recipes for select using (true);

-- Grants
grant usage on schema public to service_role;
grant all on table public.recipes to service_role;
grant all on table public.quota_usage to service_role;
grant all on table public.rate_usage to service_role;

-- Daily quota function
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

-- Per-minute rate limit function
create or replace function public.consume_rate(p_ip text, p_ip_limit int, p_total_limit int)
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
  select coalesce(sum(count), 0) into total_now from rate_usage where minute = now_min;
  select coalesce(count, 0) into ip_now from rate_usage where ip = p_ip and minute = now_min;

  if total_now >= p_total_limit then
    return jsonb_build_object('allowed', false, 'reason', 'total');
  end if;
  if ip_now >= p_ip_limit then
    return jsonb_build_object('allowed', false, 'reason', 'ip');
  end if;

  insert into rate_usage (ip, minute, count) values (p_ip, now_min, 1)
  on conflict (ip, minute) do update set count = rate_usage.count + 1;
  return jsonb_build_object('allowed', true, 'reason', null);
end;
$$;

revoke all on function public.consume_rate(text, int, int) from public, anon, authenticated;
grant execute on function public.consume_rate(text, int, int) to service_role;