-- SpinCounter: ユーザー別データ（RLS）
-- Supabase ダッシュボードの SQL Editor で実行するか、CLI で migrate してください。

create table if not exists public.records (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  prefecture text not null,
  city text not null,
  store text not null,
  machine_name text not null,
  machine_number text not null,
  rotation_count integer not null check (rotation_count > 0),
  date text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create index if not exists records_user_created_idx on public.records (user_id, created_at desc);

create table if not exists public.favorites (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  prefecture text not null,
  city text not null,
  store text not null,
  created_at timestamptz not null default now(),
  unique (user_id, store)
);

create table if not exists public.recent_inputs (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  store text not null,
  machine_name text not null,
  machine_number text not null,
  last_used_at timestamptz not null default now(),
  unique (user_id, store, machine_name, machine_number)
);

create index if not exists recent_inputs_user_last_idx on public.recent_inputs (user_id, last_used_at desc);

alter table public.records enable row level security;
alter table public.favorites enable row level security;
alter table public.recent_inputs enable row level security;

create policy "records_select_own" on public.records for select using (auth.uid() = user_id);
create policy "records_insert_own" on public.records for insert with check (auth.uid() = user_id);
create policy "records_update_own" on public.records for update using (auth.uid() = user_id);
create policy "records_delete_own" on public.records for delete using (auth.uid() = user_id);

create policy "favorites_select_own" on public.favorites for select using (auth.uid() = user_id);
create policy "favorites_insert_own" on public.favorites for insert with check (auth.uid() = user_id);
create policy "favorites_delete_own" on public.favorites for delete using (auth.uid() = user_id);

create policy "recent_inputs_select_own" on public.recent_inputs for select using (auth.uid() = user_id);
create policy "recent_inputs_insert_own" on public.recent_inputs for insert with check (auth.uid() = user_id);
create policy "recent_inputs_update_own" on public.recent_inputs for update using (auth.uid() = user_id);
create policy "recent_inputs_delete_own" on public.recent_inputs for delete using (auth.uid() = user_id);
