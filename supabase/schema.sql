-- Crystal People (Lite) — Supabase Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

create table if not exists public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null,
  employee_name text not null,
  employee_role text not null,
  department text not null,
  manager_name text not null default 'Ananya Rao',
  review_month text not null check (review_month ~ '^\d{4}-\d{2}$'),
  output_quality integer not null check (output_quality between 1 and 5),
  attendance integer not null check (attendance between 1 and 5),
  teamwork integer not null check (teamwork between 1 and 5),
  overall_score numeric(3, 2) generated always as (
    round(((output_quality + attendance + teamwork)::numeric / 3.0), 2)
  ) stored,
  comment text not null,
  ai_enhanced boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint performance_reviews_employee_month_unique unique (employee_id, review_month)
);

create index if not exists idx_reviews_employee_month
  on public.performance_reviews (employee_id, review_month desc);

create index if not exists idx_reviews_month
  on public.performance_reviews (review_month desc);

-- Automatically refresh updated_at on row updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_performance_reviews_updated_at on public.performance_reviews;
create trigger trg_performance_reviews_updated_at
  before update on public.performance_reviews
  for each row execute function public.set_updated_at();

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.performance_reviews to anon, authenticated;

-- Prototype RLS policy (hardcoded login prototype without Supabase Auth).
-- In production, replace with auth.uid() / role-based policies.
alter table public.performance_reviews enable row level security;

drop policy if exists "Prototype full access" on public.performance_reviews;
create policy "Prototype full access"
  on public.performance_reviews
  for all
  to anon, authenticated
  using (true)
  with check (true);
