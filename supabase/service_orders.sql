create extension if not exists "pgcrypto";

create table if not exists public.service_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  service_name text not null,
  customer_name text not null check (char_length(trim(customer_name)) > 0),
  schedule text,
  address text,
  status text not null default 'pending' check (status in ('pending', 'completed')),
  created_at timestamptz not null default now()
);

create index if not exists service_orders_user_id_created_at_idx
  on public.service_orders (user_id, created_at desc);

alter table public.service_orders enable row level security;

drop policy if exists "Users can read own service orders" on public.service_orders;
drop policy if exists "Users can insert own service orders" on public.service_orders;
drop policy if exists "Users can update own service orders" on public.service_orders;
drop policy if exists "Users can delete own service orders" on public.service_orders;

create policy "Users can read own service orders"
  on public.service_orders
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own service orders"
  on public.service_orders
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own service orders"
  on public.service_orders
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own service orders"
  on public.service_orders
  for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on public.service_orders from anon;
grant select, insert, update, delete on public.service_orders to authenticated;
