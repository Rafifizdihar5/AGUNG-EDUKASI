-- Jalankan sekali di Supabase: SQL Editor > New query > paste > Run

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nama text not null,
  kategori text not null,
  harga integer not null check (harga >= 0),
  durasi text not null,
  lokasi text not null,
  jenis text not null,
  ringkas text not null,
  aktivitas text[] not null default '{}',
  catatan text[] not null default '{}',
  foto_url text,
  published boolean not null default true,
  urutan integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admins (email text primary key);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'));
$$;

alter table public.programs enable row level security;
alter table public.admins enable row level security;

drop policy if exists "publik baca program terbit" on public.programs;
create policy "publik baca program terbit" on public.programs for select using (published = true or public.is_admin());
drop policy if exists "admin kelola program" on public.programs;
create policy "admin kelola program" on public.programs for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin baca diri sendiri" on public.admins;
create policy "admin baca diri sendiri" on public.admins for select using (email = (auth.jwt() ->> 'email'));

-- Bucket foto program (publik dibaca, hanya admin yang unggah)
insert into storage.buckets (id, name, public) values ('program', 'program', true) on conflict (id) do nothing;
drop policy if exists "admin unggah foto" on storage.objects;
create policy "admin unggah foto" on storage.objects for all
  using (bucket_id = 'program' and public.is_admin()) with check (bucket_id = 'program' and public.is_admin());

-- GANTI email di bawah dengan email admin, lalu buat user dengan email yang sama di Authentication > Users
insert into public.admins (email) values ('GANTI_DENGAN_EMAIL_ADMIN@gmail.com') on conflict do nothing;
