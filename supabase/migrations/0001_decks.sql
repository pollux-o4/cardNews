-- 사용자당 카드뉴스 1벌 저장 (명세: docs/spec.md "데이터")
create table if not exists public.decks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint decks_data_size check (pg_column_size(data) <= 200000)
);

alter table public.decks enable row level security;

create policy "decks: 본인 것만 읽기" on public.decks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "decks: 본인 것만 만들기" on public.decks
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "decks: 본인 것만 고치기" on public.decks
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "decks: 본인 것만 지우기" on public.decks
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.decks from anon;
grant select, insert, update, delete on public.decks to authenticated;
