-- TAHAP 4: CMS (galeri, testimoni, artikel, mitra, teks situs)
-- Jalankan SETELAH schema.sql dan tahap3.sql. Aman dijalankan ulang.

create table if not exists public.galeri (
  id uuid primary key default gen_random_uuid(),
  jenis text not null check (jenis in ('foto','video')),
  judul text not null,
  keterangan text,
  foto_url text,
  video_link text, video_tipe text check (video_tipe in ('youtube','drive','mp4')), video_id text,
  tampil boolean not null default true,
  urutan integer not null default 0,
  created_at timestamptz not null default now(),
  check ((jenis = 'foto' and foto_url is not null) or (jenis = 'video' and video_id is not null))
);
create table if not exists public.testimoni (
  id uuid primary key default gen_random_uuid(),
  bentuk text not null check (bentuk in ('tulisan','video')),
  kategori text not null default 'testimoni' check (kategori in ('testimoni','recap')),
  nama text not null,
  lembaga text,
  isi text,
  video_link text, video_tipe text check (video_tipe in ('youtube','drive','mp4')), video_id text,
  tampil boolean not null default true,
  urutan integer not null default 0,
  created_at timestamptz not null default now(),
  check ((bentuk = 'tulisan' and isi is not null) or (bentuk = 'video' and video_id is not null))
);
create table if not exists public.artikel (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  judul text not null,
  ringkas text not null,
  isi text not null,
  gambar_url text,
  terbit boolean not null default false,
  tanggal date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.mitra (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  jenis text not null check (jenis in ('instansi','sekolah')),
  logo_url text not null,
  tampil boolean not null default true,
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.konten_situs (
  kunci text primary key,
  nilai text not null,
  updated_at timestamptz not null default now()
);

alter table public.galeri enable row level security;
alter table public.testimoni enable row level security;
alter table public.artikel enable row level security;
alter table public.mitra enable row level security;
alter table public.konten_situs enable row level security;

-- Publik hanya membaca konten yang ditampilkan; admin mengelola semuanya
drop policy if exists "publik baca galeri" on public.galeri;
create policy "publik baca galeri" on public.galeri for select using (tampil or public.is_admin());
drop policy if exists "admin kelola galeri" on public.galeri;
create policy "admin kelola galeri" on public.galeri for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "publik baca testimoni" on public.testimoni;
create policy "publik baca testimoni" on public.testimoni for select using (tampil or public.is_admin());
drop policy if exists "admin kelola testimoni" on public.testimoni;
create policy "admin kelola testimoni" on public.testimoni for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "publik baca artikel" on public.artikel;
create policy "publik baca artikel" on public.artikel for select using (terbit or public.is_admin());
drop policy if exists "admin kelola artikel" on public.artikel;
create policy "admin kelola artikel" on public.artikel for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "publik baca mitra" on public.mitra;
create policy "publik baca mitra" on public.mitra for select using (tampil or public.is_admin());
drop policy if exists "admin kelola mitra" on public.mitra;
create policy "admin kelola mitra" on public.mitra for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "publik baca teks situs" on public.konten_situs;
create policy "publik baca teks situs" on public.konten_situs for select using (true);
drop policy if exists "admin kelola teks situs" on public.konten_situs;
create policy "admin kelola teks situs" on public.konten_situs for all using (public.is_admin()) with check (public.is_admin());

-- Bucket foto konten (publik dibaca, hanya admin yang unggah)
insert into storage.buckets (id, name, public) values ('konten', 'konten', true) on conflict (id) do nothing;
drop policy if exists "admin unggah konten" on storage.objects;
create policy "admin unggah konten" on storage.objects for all
  using (bucket_id = 'konten' and public.is_admin()) with check (bucket_id = 'konten' and public.is_admin());
