-- Schema Lume: tabelas com sufixo _lume isoladas do restante do projeto.
create extension if not exists pgcrypto;

-- 1) profiles_lume
create table if not exists public.profiles_lume (
  id uuid primary key default gen_random_uuid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  display_name text,
  avatar_url text,
  country_code varchar(8),
  cellphone text,
  cpf_hash text,
  cpf_last4 char(4)
);

create index if not exists profiles_lume_created_at_idx on public.profiles_lume (created_at);

alter table public.profiles_lume enable row level security;

drop policy if exists "profiles_lume_owner_all" on public.profiles_lume;
create policy "profiles_lume_owner_all"
  on public.profiles_lume for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2) accounts_lume
create table if not exists public.accounts_lume (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles_lume(id) on delete cascade,
  institution_name text,
  kind text,
  balance_cents bigint,
  synced boolean default false
);

create index if not exists accounts_lume_profile_id_idx on public.accounts_lume (profile_id);
create index if not exists accounts_lume_created_at_idx on public.accounts_lume (created_at);

alter table public.accounts_lume enable row level security;

drop policy if exists "accounts_lume_owner_all" on public.accounts_lume;
create policy "accounts_lume_owner_all"
  on public.accounts_lume for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- 3) transactions_lume
create table if not exists public.transactions_lume (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles_lume(id) on delete cascade,
  account_id uuid references public.accounts_lume(id) on delete cascade,
  description text,
  category text,
  occurred_on date,
  amount_cents bigint,
  currency char(3) default 'BRL',
  logo_url text
);

create index if not exists transactions_lume_profile_id_idx on public.transactions_lume (profile_id);
create index if not exists transactions_lume_account_id_idx on public.transactions_lume (account_id);
create index if not exists transactions_lume_occurred_on_idx on public.transactions_lume (occurred_on);
create index if not exists transactions_lume_created_at_idx on public.transactions_lume (created_at);

alter table public.transactions_lume enable row level security;

drop policy if exists "transactions_lume_owner_all" on public.transactions_lume;
create policy "transactions_lume_owner_all"
  on public.transactions_lume for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- 4) agents_lume
create table if not exists public.agents_lume (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles_lume(id) on delete cascade,
  name text,
  action text,
  avatar_url text,
  active boolean default true
);

create index if not exists agents_lume_profile_id_idx on public.agents_lume (profile_id);
create index if not exists agents_lume_created_at_idx on public.agents_lume (created_at);

alter table public.agents_lume enable row level security;

drop policy if exists "agents_lume_owner_all" on public.agents_lume;
create policy "agents_lume_owner_all"
  on public.agents_lume for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- 5) insights_lume
create table if not exists public.insights_lume (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles_lume(id) on delete cascade,
  title text,
  description text,
  image_url text,
  metric_pct numeric(5,2)
);

create index if not exists insights_lume_profile_id_idx on public.insights_lume (profile_id);
create index if not exists insights_lume_created_at_idx on public.insights_lume (created_at);

alter table public.insights_lume enable row level security;

drop policy if exists "insights_lume_owner_all" on public.insights_lume;
create policy "insights_lume_owner_all"
  on public.insights_lume for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- 6) goals_lume
create table if not exists public.goals_lume (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles_lume(id) on delete cascade,
  name text,
  target_cents bigint,
  current_cents bigint default 0,
  due_on date,
  status text default 'open'
);

create index if not exists goals_lume_profile_id_idx on public.goals_lume (profile_id);
create index if not exists goals_lume_created_at_idx on public.goals_lume (created_at);

alter table public.goals_lume enable row level security;

drop policy if exists "goals_lume_owner_all" on public.goals_lume;
create policy "goals_lume_owner_all"
  on public.goals_lume for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- 7) investments_lume
create table if not exists public.investments_lume (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles_lume(id) on delete cascade,
  name text,
  type text,
  applied_cents bigint,
  rate_pct numeric(6,2),
  liquidity text
);

create index if not exists investments_lume_profile_id_idx on public.investments_lume (profile_id);
create index if not exists investments_lume_created_at_idx on public.investments_lume (created_at);

alter table public.investments_lume enable row level security;

drop policy if exists "investments_lume_owner_all" on public.investments_lume;
create policy "investments_lume_owner_all"
  on public.investments_lume for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- 8) messages_lume
create table if not exists public.messages_lume (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles_lume(id) on delete cascade,
  role text,
  content text
);

create index if not exists messages_lume_profile_id_idx on public.messages_lume (profile_id);
create index if not exists messages_lume_created_at_idx on public.messages_lume (created_at);

alter table public.messages_lume enable row level security;

drop policy if exists "messages_lume_owner_all" on public.messages_lume;
create policy "messages_lume_owner_all"
  on public.messages_lume for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- 9) chat_sessions_lume
create table if not exists public.chat_sessions_lume (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  profile_id uuid not null references public.profiles_lume(id) on delete cascade,
  started_at timestamptz default now()
);

create index if not exists chat_sessions_lume_profile_id_idx on public.chat_sessions_lume (profile_id);
create index if not exists chat_sessions_lume_created_at_idx on public.chat_sessions_lume (created_at);

alter table public.chat_sessions_lume enable row level security;

drop policy if exists "chat_sessions_lume_owner_all" on public.chat_sessions_lume;
create policy "chat_sessions_lume_owner_all"
  on public.chat_sessions_lume for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);
