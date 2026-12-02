-- Visitor counts for editor › Traffic.
-- The public site records one row per page opened: the page path and a random
-- anonymous id the visitor's browser keeps in localStorage. No IP address, no
-- user agent, no cookies. Nobody reads the table through the API: visitors add
-- rows through track_view(), editors read daily totals through traffic_stats().

create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  path text not null,
  visitor uuid not null,
  created_at timestamptz not null default now()
);
create index if not exists page_views_created_at_idx on public.page_views (created_at);
create index if not exists page_views_visitor_idx on public.page_views (visitor, created_at);

alter table public.page_views enable row level security;
revoke all on public.page_views from anon, authenticated;

-- Record one page view. Ignores bad input and repeats of the same page by the
-- same visitor within 10 seconds (reloads, double effects).
create or replace function public.track_view(p_path text, p_visitor uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_visitor is null or p_path is null or p_path !~ '^/' or length(p_path) > 200 then
    return;
  end if;
  if exists (
    select 1 from public.page_views
    where visitor = p_visitor and path = p_path and created_at > now() - interval '10 seconds'
  ) then
    return;
  end if;
  insert into public.page_views (path, visitor) values (p_path, p_visitor);
end;
$$;

-- Daily visitors (distinct ids) and page views for the last p_days days, plus
-- totals for today / 7 / 30 days. Days run on Jakarta time (WIB). Editors only.
create or replace function public.traffic_stats(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  tz constant text := 'Asia/Jakarta';
  n integer := least(greatest(coalesce(p_days, 30), 1), 366);
  today date := (now() at time zone tz)::date;
  result jsonb;
begin
  if not private.is_editor() then
    return null;
  end if;

  with v as (
    select (created_at at time zone tz)::date as day, visitor
    from public.page_views
    where created_at >= ((today - (greatest(n, 30) - 1))::timestamp at time zone tz)
  ),
  days as (
    select d::date as day from generate_series(today - (n - 1), today, interval '1 day') d
  ),
  daily as (
    select days.day,
           count(distinct v.visitor)::int as visitors,
           count(v.visitor)::int as views
    from days left join v on v.day = days.day
    group by days.day
    order by days.day
  ),
  span(key, since) as (
    values ('today', today), ('d7', today - 6), ('d30', today - 29)
  ),
  totals as (
    select span.key,
           count(distinct v.visitor)::int as visitors,
           count(v.visitor)::int as views
    from span left join v on v.day >= span.since
    group by span.key
  )
  select jsonb_build_object(
    'today', today,
    'days', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'visitors', visitors, 'views', views) order by day), '[]'::jsonb) from daily),
    'totals', (select jsonb_object_agg(key, jsonb_build_object('visitors', visitors, 'views', views)) from totals)
  ) into result;

  return result;
end;
$$;

revoke execute on function public.track_view(text, uuid) from public;
revoke execute on function public.traffic_stats(integer) from public, anon;
grant execute on function public.track_view(text, uuid) to anon, authenticated;
grant execute on function public.traffic_stats(integer) to authenticated;
