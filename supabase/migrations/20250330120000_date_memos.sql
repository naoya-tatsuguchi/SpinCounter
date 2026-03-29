-- カレンダー日付ごとのメモ（イベント日など）
-- 既存プロジェクトでは SQL Editor でこのファイルを実行してください。

create table if not exists public.date_memos (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  date text not null,
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

create index if not exists date_memos_user_date_idx on public.date_memos (user_id, date);

alter table public.date_memos enable row level security;

create policy "date_memos_select_own" on public.date_memos for select using (auth.uid() = user_id);
create policy "date_memos_insert_own" on public.date_memos for insert with check (auth.uid() = user_id);
create policy "date_memos_update_own" on public.date_memos for update using (auth.uid() = user_id);
create policy "date_memos_delete_own" on public.date_memos for delete using (auth.uid() = user_id);
