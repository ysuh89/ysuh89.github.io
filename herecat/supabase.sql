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
-- 여기냥 점수 v2: 초당 감점. 점수는 서버가 직접 계산해요.
create or replace function public.herecat_score(p_mode int, p_level int, p_secs int, p_hints int, p_mistakes int)
returns int language sql immutable as $$
  select greatest(100, round(1000 - p_secs * (case when p_mode = 1 then 75.0 else 37.5 end) / (n * n)
                                    - 100 * p_hints - 100 * p_mistakes))::int
  from (select case when p_mode = 1 then
                 case when p_level <= 5 then 5 when p_level <= 15 then 6 when p_level <= 35 then 7
                      when p_level <= 65 then 8 when p_level <= 100 then 9 when p_level <= 300 then 10
                      when p_level <= 400 then 11 else 12 end
               else case when p_level <= 30 then 8 when p_level <= 60 then 9 else 10 end end as n) s
$$;
create or replace function public.herecat_set_score() returns trigger language plpgsql as $$
begin
  new.score := public.herecat_score(new.mode, new.level, new.secs, new.hints, new.mistakes);
  return new;
end $$;
drop trigger if exists herecat_score on public.herecat_clears;
create trigger herecat_score before insert or update on public.herecat_clears
  for each row execute function public.herecat_set_score();
update public.herecat_clears set score = public.herecat_score(mode, level, secs, hints, mistakes);
-- 여기냥 치트 막기: 너무 빠른 기록과 레벨 건너뛰기를 받지 않아요.
create or replace function public.herecat_min_secs(p_mode int, p_level int)
returns int language sql immutable as $$
  select ceil(n * n * (case when p_mode = 1 then 0.25 else 0.5 end))::int
  from (select case when p_mode = 1 then
                 case when p_level <= 5 then 5 when p_level <= 15 then 6 when p_level <= 35 then 7
                      when p_level <= 65 then 8 when p_level <= 100 then 9 when p_level <= 300 then 10
                      when p_level <= 400 then 11 else 12 end
               else case when p_level <= 30 then 8 when p_level <= 60 then 9 else 10 end end as n) s
$$;
create or replace function public.herecat_set_score() returns trigger language plpgsql as $$
begin
  -- too fast to be real: drop it quietly (the insert still succeeds, this row is skipped)
  if new.secs < public.herecat_min_secs(new.mode, new.level) then return null; end if;
  -- levels open one by one: the previous level must already be on record for this player
  if tg_op = 'INSERT' and new.level > 1 and not exists (
       select 1 from public.herecat_clears
       where uid = new.uid and mode = new.mode and level = new.level - 1) then
    return null;
  end if;
  new.score := public.herecat_score(new.mode, new.level, new.secs, new.hints, new.mistakes);
  return new;
end $$;
-- remove records that were too fast
delete from public.herecat_clears where secs < public.herecat_min_secs(mode, level);
-- 여기냥 치트 막기 v2: 최소 시간을 낮추고, 앞 레벨 기록이 몇 개 빠져 있어도 받아요.
create or replace function public.herecat_min_secs(p_mode int, p_level int)
returns int language sql immutable as $$
  select ceil(n * (case when p_mode = 1 then 0.6 else 1.2 end))::int
  from (select case when p_mode = 1 then
                 case when p_level <= 5 then 5 when p_level <= 15 then 6 when p_level <= 35 then 7
                      when p_level <= 65 then 8 when p_level <= 100 then 9 when p_level <= 300 then 10
                      when p_level <= 400 then 11 else 12 end
               else case when p_level <= 30 then 8 when p_level <= 60 then 9 else 10 end end as n) s
$$;
create or replace function public.herecat_set_score() returns trigger language plpgsql as $$
begin
  if new.secs < public.herecat_min_secs(new.mode, new.level) then return null; end if;
  -- levels open one by one: all but at most 3 of the earlier levels must be on record
  if tg_op = 'INSERT' and new.level > 4 and (
       select count(distinct level) from public.herecat_clears
       where uid = new.uid and mode = new.mode and level < new.level) < new.level - 4 then
    return null;
  end if;
  new.score := public.herecat_score(new.mode, new.level, new.secs, new.hints, new.mistakes);
  return new;
end $$;
delete from public.herecat_clears where secs < public.herecat_min_secs(mode, level);

-- 두 마리 모드 최소 시간: 한 마리 모드 + 1초
create or replace function public.herecat_min_secs(p_mode int, p_level int)
returns int language sql immutable as $$
  select ceil(n * 0.6)::int + (case when p_mode = 2 then 1 else 0 end)
  from (select case when p_mode = 1 then
                 case when p_level <= 5 then 5 when p_level <= 15 then 6 when p_level <= 35 then 7
                      when p_level <= 65 then 8 when p_level <= 100 then 9 when p_level <= 300 then 10
                      when p_level <= 400 then 11 else 12 end
               else case when p_level <= 30 then 8 when p_level <= 60 then 9 else 10 end end as n) s
$$;

-- 여기냥 치트냥이: 너무 빠른 기록을 3번 보내면 그 기기의 닉네임을 '치트냥이'로 고정해요.
create table if not exists public.herecat_flags (
  uid uuid primary key,
  hits int not null default 0,
  banned boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.herecat_flags enable row level security;  -- 정책 없음: 게임에서는 못 읽고 못 써요

create or replace function public.herecat_set_score() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.secs < herecat_min_secs(new.mode, new.level) then
    insert into herecat_flags (uid, hits) values (new.uid, 1)
      on conflict (uid) do update set hits = herecat_flags.hits + 1, updated_at = now();
    if exists (select 1 from herecat_flags where uid = new.uid and hits >= 3 and not banned) then
      update herecat_flags set banned = true where uid = new.uid;
      update herecat_clears set nick = '치트냥이' where uid = new.uid;
    end if;
    return null;
  end if;
  if tg_op = 'INSERT' and new.level > 4 and (
       select count(distinct level) from herecat_clears
       where uid = new.uid and mode = new.mode and level < new.level) < new.level - 4 then
    return null;
  end if;
  if exists (select 1 from herecat_flags where uid = new.uid and banned) then new.nick := '치트냥이'; end if;
  new.score := herecat_score(new.mode, new.level, new.secs, new.hints, new.mistakes);
  return new;
end $$;

-- 직접 치트냥이로 만들기: uid는 Table Editor의 herecat_clears에서 확인
-- insert into public.herecat_flags (uid, hits, banned) values ('여기에-uid', 3, true)
--   on conflict (uid) do update set banned = true;
-- update public.herecat_clears set nick = '치트냥이' where uid = '여기에-uid';
