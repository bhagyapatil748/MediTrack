-- MediTrack schema
-- Run this in Supabase SQL Editor for your NEW major-project Supabase project.

create extension if not exists "pgcrypto";

-- medications
create table if not exists medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  dosage text not null,
  frequency text not null default 'once_daily',
  times_per_day int not null default 1,
  quantity_remaining int not null default 0,
  refill_threshold int not null default 5,
  created_at timestamptz default now()
);

-- dose_logs
create table if not exists dose_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  medication_id uuid references medications(id) on delete cascade,
  scheduled_for timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'taken', 'missed')),
  taken_at timestamptz,
  source text not null default 'auto' check (source in ('auto', 'manual')),
  created_at timestamptz default now()
);

-- refill_alerts_log: prevents sending duplicate refill emails for the same low-stock event
create table if not exists refill_alerts_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  medication_id uuid references medications(id) on delete cascade,
  sent_at timestamptz default now()
);

-- Enable Row Level Security
alter table medications enable row level security;
alter table dose_logs enable row level security;
alter table refill_alerts_log enable row level security;

-- Policies: medications
create policy "Users can view own medications" on medications
  for select using (auth.uid() = user_id);
create policy "Users can insert own medications" on medications
  for insert with check (auth.uid() = user_id);
create policy "Users can update own medications" on medications
  for update using (auth.uid() = user_id);
create policy "Users can delete own medications" on medications
  for delete using (auth.uid() = user_id);

-- Policies: dose_logs
create policy "Users can view own dose logs" on dose_logs
  for select using (auth.uid() = user_id);
create policy "Users can insert own dose logs" on dose_logs
  for insert with check (auth.uid() = user_id);
create policy "Users can update own dose logs" on dose_logs
  for update using (auth.uid() = user_id);
create policy "Users can delete own dose logs" on dose_logs
  for delete using (auth.uid() = user_id);

-- Policies: refill_alerts_log
create policy "Users can view own refill alerts" on refill_alerts_log
  for select using (auth.uid() = user_id);
create policy "Users can insert own refill alerts" on refill_alerts_log
  for insert with check (auth.uid() = user_id);

-- Helpful index for dashboard "today" queries
create index if not exists idx_dose_logs_scheduled_for on dose_logs (scheduled_for);
create index if not exists idx_medications_user on medications (user_id);
