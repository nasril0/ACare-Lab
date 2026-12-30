create extension if not exists "pgcrypto";

create table if not exists public.service_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  customer_name text not null check (char_length(trim(customer_name)) > 0),
  service_name text not null check (char_length(trim(service_name)) > 0),
  schedule text not null default '',
  address text not null check (char_length(trim(address)) > 0),
  note text,
  location jsonb,
  attachment_name text,
  status text not null default 'Menunggu Konfirmasi',
  technician_id uuid references auth.users (id) on delete set null,
  technician_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Migrasi aman untuk tabel yang sudah ada: status "Dibatalkan" ditambahkan.
alter table public.service_bookings
  drop constraint if exists service_bookings_status_check;

alter table public.service_bookings
  add constraint service_bookings_status_check
  check (status in (
    'Menunggu Konfirmasi',
    'Dikonfirmasi',
    'Teknisi Menuju Lokasi',
    'Sedang Dikerjakan',
    'Selesai',
    'Dibatalkan'
  ));

create index if not exists service_bookings_user_id_created_at_idx
  on public.service_bookings (user_id, created_at desc);

create index if not exists service_bookings_status_created_at_idx
  on public.service_bookings (status, created_at asc);

create index if not exists service_bookings_technician_id_idx
  on public.service_bookings (technician_id);

create or replace function public.set_service_bookings_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_service_bookings_updated_at on public.service_bookings;
create trigger set_service_bookings_updated_at
  before update on public.service_bookings
  for each row
  execute function public.set_service_bookings_updated_at();

alter table public.service_bookings enable row level security;

drop policy if exists "Users can read own service bookings" on public.service_bookings;
drop policy if exists "Admins can read all service bookings" on public.service_bookings;
drop policy if exists "Technicians can read available or assigned service bookings" on public.service_bookings;
drop policy if exists "Users can create own service bookings" on public.service_bookings;
drop policy if exists "Admins can update all service bookings" on public.service_bookings;
drop policy if exists "Technicians can claim or update assigned service bookings" on public.service_bookings;
drop policy if exists "Users can delete own service bookings" on public.service_bookings;
drop policy if exists "Admins can delete all service bookings" on public.service_bookings;

-- Pelanggan hanya melihat pesanannya sendiri.
create policy "Users can read own service bookings"
  on public.service_bookings
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Admin melihat semua pesanan.
create policy "Admins can read all service bookings"
  on public.service_bookings
  for select
  to authenticated
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Teknisi melihat pesanan "Dikonfirmasi" yang belum diambil dan pesanan miliknya.
create policy "Technicians can read available or assigned service bookings"
  on public.service_bookings
  for select
  to authenticated
  using (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'teknisi'
    and (
      (status = 'Dikonfirmasi' and technician_id is null)
      or technician_id = auth.uid()
    )
  );

-- Pesanan baru selalu dibuat atas nama akun sendiri dengan status awal.
create policy "Users can create own service bookings"
  on public.service_bookings
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and status = 'Menunggu Konfirmasi'
    and technician_id is null
    and technician_name is null
  );

-- Admin dapat mengubah status semua pesanan.
create policy "Admins can update all service bookings"
  on public.service_bookings
  for update
  to authenticated
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Teknisi hanya dapat mengambil pesanan "Dikonfirmasi" yang belum diambil,
-- atau memperbarui pesanan yang sudah ditugaskan kepada dirinya sendiri.
create policy "Technicians can claim or update assigned service bookings"
  on public.service_bookings
  for update
  to authenticated
  using (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'teknisi'
    and status <> 'Dibatalkan'
    and (
      technician_id = auth.uid()
      or (technician_id is null and status = 'Dikonfirmasi')
    )
  )
  with check (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'teknisi'
    and technician_id = auth.uid()
    and status in ('Dikonfirmasi', 'Teknisi Menuju Lokasi', 'Sedang Dikerjakan', 'Selesai')
  );

create policy "Users can delete own service bookings"
  on public.service_bookings
  for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "Admins can delete all service bookings"
  on public.service_bookings
  for delete
  to authenticated
  using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

revoke all on public.service_bookings from anon;
grant select, insert, update, delete on public.service_bookings to authenticated;
