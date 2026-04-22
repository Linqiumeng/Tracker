-- ============================================================
-- Tracker App — Database Migration
-- Run this entire file in Supabase: Dashboard > SQL Editor > New query
-- ============================================================

-- ── categories ───────────────────────────────────────────────
create table if not exists categories (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  color_text text not null,
  color_bg   text not null,
  created_at timestamptz not null default now()
);

alter table categories enable row level security;

create policy "users can manage own categories"
  on categories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── expenses ─────────────────────────────────────────────────
create table if not exists expenses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  amount      numeric(10, 2) not null check (amount > 0),
  category_id uuid references categories(id) on delete set null,
  date        date not null default current_date,
  note        text,
  created_at  timestamptz not null default now()
);

alter table expenses enable row level security;

create policy "users can manage own expenses"
  on expenses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── weight_logs ───────────────────────────────────────────────
create table if not exists weight_logs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  weight_kg  numeric(5, 2) not null check (weight_kg > 0),
  date       date not null default current_date,
  note       text,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

alter table weight_logs enable row level security;

create policy "users can manage own weight logs"
  on weight_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── goals ────────────────────────────────────────────────────
create table if not exists goals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  type            text not null check (type in ('weight', 'monthly_budget', 'category_budget')),
  target_value    numeric(10, 2),
  deadline        date,
  category_id     uuid references categories(id) on delete cascade,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table goals enable row level security;

create policy "users can manage own goals"
  on goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── seed default categories (runs on first login via trigger) ─
-- Called by the app after first sign-in; see /lib/supabase/seed-categories.ts
