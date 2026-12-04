-- ============================================================================
-- CASINOVERSE — SUPABASE POSTGRESQL SCHEMA, RLS POLICIES & ATOMIC WALLET RPCS
-- Virtual Play Money Only (College Fest Edition)
-- Paste and run in Supabase Dashboard -> SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ENUMS
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.game_id_enum as enum (
    'cyber-dice',
    'neon-blackjack',
    'higher-lower',
    'quantum-roulette'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.table_status_enum as enum ('AVAILABLE', 'FULL', 'IN PROGRESS');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.tx_type_enum as enum (
    'STARTING_BONUS',
    'GAME_ENTRY',
    'GAME_REWARD',
    'MISSION_REWARD',
    'ACHIEVEMENT_REWARD',
    'CHALLENGE_REWARD',
    'ADMIN_ADJUSTMENT'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.game_outcome_enum as enum ('WIN', 'LOSS', 'PUSH');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.duel_status_enum as enum ('PENDING', 'ACCEPTED', 'DECLINED', 'COMPLETED');
exception when duplicate_object then null;
end $$;

-- ----------------------------------------------------------------------------
-- 2. TABLES
-- ----------------------------------------------------------------------------

-- Player profiles linked to Supabase auth.users
create table if not exists public.players (
  id uuid primary key references auth.users(id) on delete cascade,
  casino_id text not null unique,
  full_name text not null,
  username text not null unique,
  email text not null unique,
  department text not null,
  avatar_id text not null default 'ace-cyan',
  virtual_balance integer not null default 0 check (virtual_balance >= 0),
  starting_bonus_claimed boolean not null default false,
  ceo_outfit_unlocked boolean not null default false,
  employee_of_the_month boolean not null default false,
  bouncer_passed boolean not null default false,
  bouncer_lockouts integer not null default 0 check (bouncer_lockouts >= 0),
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Centralized Virtual Wallet Transaction Ledger
create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  tx_code text not null unique,
  player_id uuid not null references public.players(id) on delete cascade,
  type public.tx_type_enum not null,
  amount integer not null,
  previous_balance integer not null check (previous_balance >= 0),
  new_balance integer not null check (new_balance >= 0),
  reason text not null,
  unique_claim_key text,
  created_at timestamptz not null default now(),
  constraint uq_player_unique_claim unique (player_id, unique_claim_key)
);

-- Game History Records
create table if not exists public.game_records (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  game_id public.game_id_enum not null,
  game_name text not null,
  wager integer not null check (wager > 0),
  payout integer not null default 0 check (payout >= 0),
  net_profit integer not null,
  outcome public.game_outcome_enum not null,
  summary text not null,
  created_at timestamptz not null default now()
);

-- Game Tables & Live Occupancy
create table if not exists public.casino_tables (
  id text primary key,
  game_id public.game_id_enum not null unique,
  name text not null,
  description text not null,
  entry_fee integer not null check (entry_fee > 0),
  current_players integer not null default 0 check (current_players >= 0),
  max_players integer not null check (max_players > 0),
  status public.table_status_enum not null default 'AVAILABLE',
  updated_at timestamptz not null default now()
);

-- Bounty Missions Catalog
create table if not exists public.missions (
  id text primary key,
  title text not null,
  description text not null,
  difficulty text not null,
  reward integer not null check (reward > 0),
  target integer not null check (target > 0),
  mission_type text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Player Mission Claims (prevents duplicate claims)
create table if not exists public.player_mission_claims (
  player_id uuid not null references public.players(id) on delete cascade,
  mission_id text not null references public.missions(id) on delete cascade,
  claimed_at timestamptz not null default now(),
  primary key (player_id, mission_id)
);

-- Achievements Catalog & Unlocks
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  reward integer not null check (reward > 0),
  icon_key text not null
);

create table if not exists public.player_achievements (
  player_id uuid not null references public.players(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (player_id, achievement_id)
);

-- Friend Duels (1v1 Challenges)
create table if not exists public.duel_challenges (
  id uuid primary key default gen_random_uuid(),
  challenger_id uuid references public.players(id) on delete set null,
  challenger_name text not null,
  challenger_casino_id text not null,
  opponent_id uuid references public.players(id) on delete set null,
  opponent_name text not null,
  opponent_casino_id text not null,
  game_id public.game_id_enum not null,
  wager integer not null check (wager > 0),
  status public.duel_status_enum not null default 'PENDING',
  winner_name text,
  summary text,
  created_at timestamptz not null default now()
);

-- Hire or Fire — Interview Showdown Records
create table if not exists public.hire_or_fire_records (
  player_id uuid primary key references public.players(id) on delete cascade,
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  best_score integer not null default 0 check (best_score >= 0),
  last_played_at timestamptz
);

-- Platform / Organizer Event Configuration (Singleton row id = 1)
create table if not exists public.admin_config (
  id integer primary key default 1 check (id = 1),
  starting_chips integer not null default 1000 check (starting_chips >= 0),
  event_active boolean not null default true,
  championship_active boolean not null default true,
  championship_ends_at timestamptz not null default (now() + interval '6 hours'),
  event_headline text not null default 'TechFest Annual Virtual Arena Finals — Round 2 Open',
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES FOR LEADERBOARD & LEDGER QUERIES
-- ----------------------------------------------------------------------------
create index if not exists idx_players_balance on public.players (virtual_balance desc);
create index if not exists idx_wallet_tx_player_time on public.wallet_transactions (player_id, created_at desc);
create index if not exists idx_game_records_player_time on public.game_records (player_id, created_at desc);
create index if not exists idx_duels_participants on public.duel_challenges (challenger_id, opponent_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 4. PUBLIC LEADERBOARD VIEW (safe read-only projection)
-- ----------------------------------------------------------------------------
create or replace view public.leaderboard_view as
select
  p.id,
  p.casino_id,
  p.full_name,
  p.username,
  p.department,
  p.avatar_id,
  p.virtual_balance,
  p.ceo_outfit_unlocked,
  p.employee_of_the_month,
  coalesce(count(g.id) filter (where g.outcome = 'WIN'), 0)::integer as wins,
  coalesce(count(g.id), 0)::integer as games_played,
  rank() over (order by p.virtual_balance desc, p.created_at asc) as arena_rank
from public.players p
left join public.game_records g on g.player_id = p.id
group by p.id;

-- ----------------------------------------------------------------------------
-- 5. ATOMIC WALLET & GAME RPC FUNCTIONS (Prevents negative balance & dupes)
-- ----------------------------------------------------------------------------

-- Grant starting virtual chips EXACTLY ONCE per player
create or replace function public.grant_starting_bonus_once(p_player_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_player public.players%rowtype;
  v_starting integer;
  v_new_balance integer;
begin
  if auth.uid() is distinct from p_player_id then
    raise exception 'Unauthorized wallet access';
  end if;

  select * into v_player from public.players where id = p_player_id for update;
  if not found then
    raise exception 'Player profile not found';
  end if;

  if v_player.starting_bonus_claimed then
    return v_player.virtual_balance;
  end if;

  select starting_chips into v_starting from public.admin_config where id = 1;
  v_starting := coalesce(v_starting, 1000);
  v_new_balance := v_player.virtual_balance + v_starting;

  perform set_config('app.allow_protected_player_update', 'on', true);

  update public.players
  set virtual_balance = v_new_balance,
      starting_bonus_claimed = true,
      updated_at = now()
  where id = p_player_id;

  insert into public.wallet_transactions (
    tx_code, player_id, type, amount, previous_balance, new_balance, reason, unique_claim_key
  ) values (
    'TX-' || upper(substr(gen_random_uuid()::text, 1, 8)),
    p_player_id,
    'STARTING_BONUS',
    v_starting,
    v_player.virtual_balance,
    v_new_balance,
    'Welcome Virtual Chip Allocation (One-Time Registration Bonus)',
    'STARTING_BONUS'
  );

  return v_new_balance;
end;
$$;

-- Deduct virtual chips safely (never allows negative balance)
create or replace function public.deduct_virtual_chips(
  p_amount integer,
  p_reason text
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_prev integer;
  v_next integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if p_amount <= 0 then
    raise exception 'Amount must be positive';
  end if;

  select virtual_balance into v_prev from public.players where id = v_uid for update;
  if not found then
    raise exception 'Player not found';
  end if;
  if v_prev < p_amount then
    raise exception 'Insufficient virtual chips';
  end if;

  v_next := v_prev - p_amount;
  perform set_config('app.allow_protected_player_update', 'on', true);

  update public.players
  set virtual_balance = v_next,
      updated_at = now()
  where id = v_uid;

  insert into public.wallet_transactions (
    tx_code, player_id, type, amount, previous_balance, new_balance, reason
  ) values (
    'TX-' || upper(substr(gen_random_uuid()::text, 1, 8)),
    v_uid,
    'GAME_ENTRY',
    -p_amount,
    v_prev,
    v_next,
    p_reason
  );

  return v_next;
end;
$$;

-- Credit virtual chips with optional idempotency key (prevents duplicate rewards)
create or replace function public.credit_virtual_chips(
  p_amount integer,
  p_type public.tx_type_enum,
  p_reason text,
  p_unique_claim_key text default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_prev integer;
  v_next integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if p_amount <= 0 then
    raise exception 'Credit amount must be positive';
  end if;

  select virtual_balance into v_prev from public.players where id = v_uid for update;
  if not found then
    raise exception 'Player not found';
  end if;

  if p_unique_claim_key is not null and exists (
    select 1 from public.wallet_transactions
    where player_id = v_uid and unique_claim_key = p_unique_claim_key
  ) then
    raise exception 'Reward already claimed';
  end if;

  v_next := v_prev + p_amount;
  perform set_config('app.allow_protected_player_update', 'on', true);

  update public.players
  set virtual_balance = v_next,
      updated_at = now()
  where id = v_uid;

  insert into public.wallet_transactions (
    tx_code, player_id, type, amount, previous_balance, new_balance, reason, unique_claim_key
  ) values (
    'TX-' || upper(substr(gen_random_uuid()::text, 1, 8)),
    v_uid,
    p_type,
    p_amount,
    v_prev,
    v_next,
    p_reason,
    p_unique_claim_key
  );

  return v_next;
end;
$$;

-- Record Hire or Fire match and unlock Employee of the Month + CEO Outfit on win
create or replace function public.record_hire_or_fire_result(
  p_won boolean,
  p_score integer
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  insert into public.hire_or_fire_records (player_id, wins, losses, best_score, last_played_at)
  values (
    v_uid,
    case when p_won then 1 else 0 end,
    case when p_won then 0 else 1 end,
    greatest(0, p_score),
    now()
  )
  on conflict (player_id) do update
  set wins = hire_or_fire_records.wins + (case when p_won then 1 else 0 end),
      losses = hire_or_fire_records.losses + (case when p_won then 0 else 1 end),
      best_score = greatest(hire_or_fire_records.best_score, greatest(0, p_score)),
      last_played_at = now();

  if p_won then
    perform set_config('app.allow_protected_player_update', 'on', true);
    update public.players
    set ceo_outfit_unlocked = true,
        employee_of_the_month = true,
        updated_at = now()
    where id = v_uid;
  end if;
end;
$$;

-- Record Bouncer security gate pass or 15s lockout event
create or replace function public.record_bouncer_event(
  p_passed boolean,
  p_locked_out boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    return;
  end if;

  perform set_config('app.allow_protected_player_update', 'on', true);
  update public.players
  set bouncer_passed = case when p_passed then true else bouncer_passed end,
      bouncer_lockouts = bouncer_lockouts + (case when p_locked_out then 1 else 0 end),
      updated_at = now()
  where id = v_uid;
end;
$$;

-- Trigger guard preventing direct client updates to protected balance/role fields
create or replace function public.guard_protected_player_fields()
returns trigger
language plpgsql
as $$
begin
  if coalesce(current_setting('app.allow_protected_player_update', true), '') <> 'on'
     and auth.role() not in ('service_role', 'postgres') then
    if new.virtual_balance is distinct from old.virtual_balance
       or new.starting_bonus_claimed is distinct from old.starting_bonus_claimed
       or new.is_admin is distinct from old.is_admin
       or new.ceo_outfit_unlocked is distinct from old.ceo_outfit_unlocked
       or new.employee_of_the_month is distinct from old.employee_of_the_month
       or new.bouncer_passed is distinct from old.bouncer_passed
       or new.bouncer_lockouts is distinct from old.bouncer_lockouts then
      raise exception 'Protected wallet and reward fields can only be modified via server RPCs';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_protected_player_fields on public.players;
create trigger trg_guard_protected_player_fields
  before update on public.players
  for each row execute function public.guard_protected_player_fields();

-- Non-recursive helper to check admin flag safely inside RLS policies
create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.players where id = auth.uid() and is_admin = true
  );
$$;

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.players enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.game_records enable row level security;
alter table public.casino_tables enable row level security;
alter table public.missions enable row level security;
alter table public.player_mission_claims enable row level security;
alter table public.achievements enable row level security;
alter table public.player_achievements enable row level security;
alter table public.duel_challenges enable row level security;
alter table public.hire_or_fire_records enable row level security;
alter table public.admin_config enable row level security;

-- Players: read own full profile (or public leaderboard_view), insert/update own non-balance fields
drop policy if exists "players_select_own_or_admin" on public.players;
create policy "players_select_own_or_admin" on public.players
  for select using (
    auth.uid() = id or public.is_current_user_admin()
  );

drop policy if exists "players_insert_own" on public.players;
create policy "players_insert_own" on public.players
  for insert with check (auth.uid() = id and virtual_balance = 0 and starting_bonus_claimed = false and is_admin = false);

drop policy if exists "players_update_own_profile" on public.players;
create policy "players_update_own_profile" on public.players
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- Wallet transactions: read own only (writes go through SECURITY DEFINER RPCs)
drop policy if exists "tx_select_own" on public.wallet_transactions;
create policy "tx_select_own" on public.wallet_transactions
  for select using (auth.uid() = player_id);

-- Game records: read/insert own
drop policy if exists "game_records_select_own" on public.game_records;
create policy "game_records_select_own" on public.game_records
  for select using (auth.uid() = player_id);

drop policy if exists "game_records_insert_own" on public.game_records;
create policy "game_records_insert_own" on public.game_records
  for insert with check (auth.uid() = player_id);

-- Public catalogs: tables, missions, achievements, admin_config readable by authenticated & anon
drop policy if exists "tables_read_all" on public.casino_tables;
create policy "tables_read_all" on public.casino_tables for select using (true);

drop policy if exists "missions_read_all" on public.missions;
create policy "missions_read_all" on public.missions for select using (true);

drop policy if exists "achievements_read_all" on public.achievements;
create policy "achievements_read_all" on public.achievements for select using (true);

drop policy if exists "admin_config_read_all" on public.admin_config;
create policy "admin_config_read_all" on public.admin_config for select using (true);

-- Admin write policies (using non-recursive helper)
drop policy if exists "tables_admin_write" on public.casino_tables;
create policy "tables_admin_write" on public.casino_tables
  for all using (public.is_current_user_admin());

drop policy if exists "missions_admin_write" on public.missions;
create policy "missions_admin_write" on public.missions
  for all using (public.is_current_user_admin());

drop policy if exists "admin_config_admin_write" on public.admin_config;
create policy "admin_config_admin_write" on public.admin_config
  for all using (public.is_current_user_admin());

-- Mission claims & Achievements & Hire or Fire: player owns their rows
drop policy if exists "mission_claims_own" on public.player_mission_claims;
create policy "mission_claims_own" on public.player_mission_claims
  for all using (auth.uid() = player_id) with check (auth.uid() = player_id);

drop policy if exists "player_achievements_own" on public.player_achievements;
create policy "player_achievements_own" on public.player_achievements
  for all using (auth.uid() = player_id) with check (auth.uid() = player_id);

drop policy if exists "hire_or_fire_own" on public.hire_or_fire_records;
create policy "hire_or_fire_own" on public.hire_or_fire_records
  for select using (auth.uid() = player_id);

-- Duels: participants can view and update
drop policy if exists "duels_participant_access" on public.duel_challenges;
create policy "duels_participant_access" on public.duel_challenges
  for all using (auth.uid() = challenger_id or auth.uid() = opponent_id)
  with check (auth.uid() = challenger_id or auth.uid() = opponent_id);

-- ----------------------------------------------------------------------------
-- 7. SEED DATA
-- ----------------------------------------------------------------------------
insert into public.admin_config (id, starting_chips, event_active, championship_active, event_headline)
values (1, 1000, true, true, 'TechFest Annual Virtual Arena Finals — Round 2 Open')
on conflict (id) do nothing;

insert into public.casino_tables (id, game_id, name, description, entry_fee, current_players, max_players, status)
values
  ('table-cyber-dice', 'cyber-dice', 'Cyber Dice', 'Predict Low (2-6), Exact (7), or High (8-12) across dual precision 3D dice.', 25, 4, 8, 'AVAILABLE'),
  ('table-neon-blackjack', 'neon-blackjack', 'Neon Blackjack', 'Outscore the house dealer up to 21 without busting on sleek obsidian cards.', 50, 5, 6, 'IN PROGRESS'),
  ('table-higher-lower', 'higher-lower', 'Higher or Lower', 'Chain consecutive card predictions to build escalating streak multipliers.', 25, 3, 10, 'AVAILABLE'),
  ('table-quantum-roulette', 'quantum-roulette', 'Quantum Roulette', 'Select single numbers or colors on the rotating brushed-gold European wheel.', 50, 8, 8, 'FULL')
on conflict (id) do nothing;

insert into public.missions (id, title, description, difficulty, reward, target, mission_type)
values
  ('mission-three-games', 'Play Three Different Games', 'Record at least one completed round across 3 distinct casino tables.', 'Starter', 250, 3, 'distinct_games'),
  ('mission-two-wins', 'Win Two Consecutive Games', 'Achieve a back-to-back winning streak in any arena game.', 'Tactical', 350, 2, 'consecutive_wins'),
  ('mission-all-games', 'Try Every Game Once', 'Experience all 4 core tables: Cyber Dice, Neon Blackjack, Higher or Lower, and Quantum Roulette.', 'High Stakes', 500, 4, 'all_games_once'),
  ('mission-logic-challenge', 'Complete a Logic Challenge', 'Solve at least one Comeback Logic Challenge on the Missions page.', 'Starter', 200, 1, 'logic_challenge')
on conflict (id) do nothing;

insert into public.achievements (id, title, description, reward, icon_key)
values
  ('ach-first-win', 'First Win', 'Claim victory in any CASINOVERSE game round.', 100, 'first_win'),
  ('ach-lucky-seven', 'Lucky Seven', 'Hit an exact sum of 7 in Cyber Dice.', 150, 'lucky_seven'),
  ('ach-winning-streak', 'Winning Streak', 'Reach 3 consecutive wins across arena games.', 300, 'win_streak'),
  ('ach-high-roller', 'High Roller', 'Accumulate a virtual chip balance of 2,500 or more.', 400, 'high_roller'),
  ('ach-game-explorer', 'Game Explorer', 'Play all four signature tables in the arena.', 250, 'game_explorer'),
  ('ach-employee-month', 'Employee of the Month', 'Defeat Mr. Ledger in Hire or Fire – Interview Showdown.', 500, 'employee_month')
on conflict (id) do nothing;
