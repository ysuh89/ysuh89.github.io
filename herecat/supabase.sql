-- 여기냥 전체 기록: Supabase SQL Editor에서 한 번 실행하세요.
create table if not exists public.herecat_clears (
  id bigint generated always as identity primary key,
  uid uuid not null,
  nick text not null default '' check (char_length(nick) <= 12),
  mode smallint not null check (mode in (1, 2)),
  level int not null check (level between 1 and 1000),
  secs int not null check (secs between 1 and 86400),
  hints int not null default 0 check (hints between 0 and 999),
  mistakes smallint not null default 0 check (mistakes between 0 and 3),
  created_at timestamptz not null default now()
);
create index if not exists herecat_clears_level on public.herecat_clears (mode, level, secs);
create index if not exists herecat_clears_uid on public.herecat_clears (uid, created_at);

alter table public.herecat_clears enable row level security;
drop policy if exists "herecat add clear" on public.herecat_clears;
create policy "herecat add clear" on public.herecat_clears for insert to anon, authenticated with check (true);
drop policy if exists "herecat read clears" on public.herecat_clears;
create policy "herecat read clears" on public.herecat_clears for select to anon, authenticated using (true);
grant select, insert on public.herecat_clears to anon, authenticated;

-- 한 레벨의 전체 통계와 순위 10위. p_secs를 주면 그보다 빠른 사람 수(faster)도 돌려줘요.
create or replace function public.herecat_level(p_mode int, p_level int, p_secs int default null, p_uid uuid default null)
returns json language sql stable as $$
  with best as (
    select distinct on (uid) uid, secs, hints
    from public.herecat_clears
    where mode = p_mode and level = p_level
    order by uid, secs, hints
  ), names as (
    select distinct on (uid) uid, nick
    from public.herecat_clears
    where uid in (select uid from best)
    order by uid, created_at desc
  )
  select json_build_object(
    'players', (select count(*) from best),
    'avg_secs', (select round(avg(secs)) from best),
    'avg_hints', (select round(avg(hints), 1) from best),
    'faster', (select count(*) from best where p_secs is not null and secs < p_secs and uid is distinct from p_uid),
    'top', (select coalesce(json_agg(t), '[]'::json) from (
      select n.nick, b.secs, b.hints, (b.uid = p_uid) as me
      from best b join names n using (uid)
      order by b.secs, b.hints limit 10) t)
  );
$$;
grant execute on function public.herecat_level(int, int, int, uuid) to anon, authenticated;

-- 전체 순위: 깬 레벨 수. 같으면 먼저 달성한 사람이 위. 상위 20명과 내 순위.
create or replace function public.herecat_board(p_mode int, p_uid uuid default null)
returns json language sql stable as $$
  with firsts as (
    select uid, level, min(created_at) as at
    from public.herecat_clears where mode = p_mode
    group by uid, level
  ), per as (
    select uid, count(*) as cleared, max(level) as top_level, max(at) as reached
    from firsts group by uid
  ), ranked as (
    select per.*, rank() over (order by cleared desc, reached) as rk from per
  ), names as (
    select distinct on (uid) uid, nick from public.herecat_clears
    where uid in (select uid from ranked) order by uid, created_at desc
  )
  select json_build_object(
    'players', (select count(*) from ranked),
    'me', (select json_build_object('rank', rk, 'cleared', cleared) from ranked where uid = p_uid),
    'top', (select coalesce(json_agg(t), '[]'::json) from (
      select r.rk as rank, n.nick, r.cleared, r.top_level, (r.uid = p_uid) as me
      from ranked r join names n using (uid) order by r.rk limit 20) t)
  );
$$;
grant execute on function public.herecat_board(int, uuid) to anon, authenticated;
-- 여기냥 점수제: SQL Editor에서 한 번 실행하세요. (여러 번 실행해도 괜찮아요)
alter table public.herecat_clears add column if not exists score smallint check (score between 0 and 1000);
update public.herecat_clears set score = greatest(100, 1000 - 100 * hints - 100 * mistakes) where score is null;

-- 레벨 순위: 점수 높은 순, 같으면 빠른 순
drop function if exists public.herecat_level(int, int, int, uuid);
create or replace function public.herecat_level(p_mode int, p_level int, p_score int default null, p_secs int default null, p_uid uuid default null)
returns json language sql stable as $$
  with best as (
    select distinct on (uid) uid, coalesce(score, greatest(100, 1000 - 100 * hints - 100 * mistakes)) as score, secs, hints
    from public.herecat_clears
    where mode = p_mode and level = p_level
    order by uid, 2 desc, secs
  ), names as (
    select distinct on (uid) uid, nick
    from public.herecat_clears
    where uid in (select uid from best)
    order by uid, created_at desc
  )
  select json_build_object(
    'players', (select count(*) from best),
    'avg_score', (select round(avg(score)) from best),
    'avg_secs', (select round(avg(secs)) from best),
    'better', (select count(*) from best where p_score is not null and uid is distinct from p_uid
                 and (score > p_score or (score = p_score and secs < p_secs))),
    'top', (select coalesce(json_agg(t), '[]'::json) from (
      select n.nick, b.score, b.secs, b.hints, (b.uid = p_uid) as me
      from best b join names n using (uid)
      order by b.score desc, b.secs limit 10) t)
  );
$$;
grant execute on function public.herecat_level(int, int, int, int, uuid) to anon, authenticated;

-- 전체 순위: 깬 레벨 수, 같으면 총점(레벨마다 최고 점수의 합)
create or replace function public.herecat_board(p_mode int, p_uid uuid default null)
returns json language sql stable as $$
  with lv as (
    select uid, level, max(coalesce(score, greatest(100, 1000 - 100 * hints - 100 * mistakes))) as best
    from public.herecat_clears where mode = p_mode
    group by uid, level
  ), per as (
    select uid, count(*) as cleared, sum(best) as total from lv group by uid
  ), ranked as (
    select per.*, rank() over (order by cleared desc, total desc) as rk from per
  ), names as (
    select distinct on (uid) uid, nick from public.herecat_clears
    where uid in (select uid from ranked) order by uid, created_at desc
  )
  select json_build_object(
    'players', (select count(*) from ranked),
    'me', (select json_build_object('rank', rk, 'cleared', cleared, 'total', total) from ranked where uid = p_uid),
    'top', (select coalesce(json_agg(t), '[]'::json) from (
      select r.rk as rank, n.nick, r.cleared, r.total, (r.uid = p_uid) as me
      from ranked r join names n using (uid) order by r.rk limit 20) t)
  );
$$;
grant execute on function public.herecat_board(int, uuid) to anon, authenticated;
