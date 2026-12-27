-- TAHAP 3: booking, kuota harian, aturan tanggal, status pembayaran
-- Jalankan SETELAH schema.sql: SQL Editor > New query > paste > Run
-- Aman dijalankan ulang: untuk memperbarui dari versi lama (kuota 300, satu jumlah peserta), jalankan ulang file ini.

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  kode text unique,
  status text not null default 'pending' check (status in ('pending', 'deal', 'ditolak')),
  lembaga text not null,
  alamat text not null,
  pic text not null,
  wa text not null,
  jenjang text not null check (jenjang in ('PAUD/TK','SD/MI','SMP/MTs','SMA/SMK','Mahasiswa','Umum','Komunitas','Perusahaan')),
  email text,
  catatan text,
  pax integer not null,   -- total peserta (jumlah semua program); batas atas dijaga fungsi kuota_maks()
  tanggal date not null,
  pembayaran text not null default 'belum_bayar' check (pembayaran in ('belum_bayar','dp','lunas','dibatalkan')),
  catatan_bayar text,
  created_at timestamptz not null default now(),
  approved_at timestamptz
);
create index if not exists bookings_tanggal_status_idx on public.bookings (tanggal, status);
create index if not exists bookings_wa_idx on public.bookings (wa, created_at);

create table if not exists public.booking_programs (
  booking_id uuid not null references public.bookings(id) on delete cascade,
  slug text not null, nama text not null, harga integer not null, pax integer,
  primary key (booking_id, slug)
);
create table if not exists public.payment_log (
  id bigint generated always as identity primary key,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  status text not null, catatan text, created_at timestamptz not null default now()
);
create table if not exists public.date_rules (
  tanggal date primary key,
  status text not null check (status in ('full','unavailable')),
  catatan text
);

-- Pengaturan kapasitas harian (ubah angkanya di tabel ini, tanpa mengubah kode)
create table if not exists public.pengaturan (nama text primary key, nilai integer not null);
insert into public.pengaturan (nama, nilai) values ('kuota_harian', 1000) on conflict (nama) do nothing;
alter table public.pengaturan enable row level security;
drop policy if exists "admin kelola pengaturan" on public.pengaturan;
create policy "admin kelola pengaturan" on public.pengaturan for all using (public.is_admin()) with check (public.is_admin());

-- Migrasi dari versi lama (aman dijalankan berulang)
alter table public.bookings drop constraint if exists bookings_pax_check;
alter table public.bookings add constraint bookings_pax_check check (pax >= 1);
alter table public.booking_programs add column if not exists pax integer;
update public.booking_programs bp set pax = b.pax from public.bookings b where bp.booking_id = b.id and bp.pax is null;

insert into public.pengaturan (nama, nilai) values ('minimal_pesanan', 1) on conflict (nama) do nothing;

-- Batas khusus untuk tanggal tertentu. Kolom kosong berarti memakai batas umum.
create table if not exists public.aturan_kuota (
  tanggal date primary key,
  maks integer check (maks is null or maks >= 1),
  min integer check (min is null or min >= 1),
  catatan text,
  check (maks is null or min is null or min <= maks)
);
alter table public.aturan_kuota enable row level security;
drop policy if exists "admin kelola aturan_kuota" on public.aturan_kuota;
create policy "admin kelola aturan_kuota" on public.aturan_kuota for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.kuota_maks() returns integer
language sql stable security definer set search_path = public as $$
  select coalesce((select nilai from public.pengaturan where nama = 'kuota_harian'), 1000)
$$;
create or replace function public.kuota_min() returns integer
language sql stable security definer set search_path = public as $$
  select coalesce((select nilai from public.pengaturan where nama = 'minimal_pesanan'), 1)
$$;
create or replace function public.kuota_maks(d date) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce((select maks from public.aturan_kuota where tanggal = d), public.kuota_maks())
$$;
create or replace function public.kuota_min(d date) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce((select min from public.aturan_kuota where tanggal = d), public.kuota_min())
$$;
grant execute on function public.kuota_maks(), public.kuota_min(), public.kuota_maks(date), public.kuota_min(date) to anon, authenticated, service_role;

alter table public.bookings enable row level security;
alter table public.booking_programs enable row level security;
alter table public.payment_log enable row level security;
alter table public.date_rules enable row level security;

drop policy if exists "admin kelola bookings" on public.bookings;
create policy "admin kelola bookings" on public.bookings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin kelola booking_programs" on public.booking_programs;
create policy "admin kelola booking_programs" on public.booking_programs for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin kelola payment_log" on public.payment_log;
create policy "admin kelola payment_log" on public.payment_log for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin kelola date_rules" on public.date_rules;
create policy "admin kelola date_rules" on public.date_rules for all using (public.is_admin()) with check (public.is_admin());
-- Tidak ada policy untuk publik: data kontak PIC tidak bisa dibaca lewat API publik.

create or replace function public.hari_ini() returns date
language sql stable as $$ select (now() at time zone 'Asia/Jakarta')::date $$;

-- Publik: hanya angka kuota per tanggal, tanpa data pemesan
drop function if exists public.kuota_kalender(date, date);
create function public.kuota_kalender(dari date, sampai date)
returns table (tanggal date, terpakai integer, status text, maks integer, min integer)
language sql stable security definer set search_path = public as $$
  select d::date,
    coalesce((select sum(b.pax) from public.bookings b
      where b.tanggal = d::date and b.status = 'deal' and b.pembayaran <> 'dibatalkan'), 0)::integer,
    coalesce((select r.status from public.date_rules r where r.tanggal = d::date), 'tersedia'),
    public.kuota_maks(d::date),
    public.kuota_min(d::date)
  from generate_series(dari::timestamp, least(sampai, dari + 400)::timestamp, interval '1 day') d;
$$;
grant execute on function public.kuota_kalender(date, date) to anon, authenticated;

-- Hanya dipanggil dari server website (service role), bukan langsung dari browser.
-- Tiap program punya jumlah peserta sendiri; total semua program dihitung terhadap kuota harian.
create or replace function public.ajukan_booking(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_tgl date; v_total integer; v_terpakai integer; v_kuota integer; v_min integer; v_id uuid; v_n integer;
begin
  v_tgl := (p->>'tanggal')::date;
  if v_tgl is null then raise exception 'Data belum lengkap'; end if;
  if coalesce(trim(p->>'lembaga'),'') = '' or coalesce(trim(p->>'alamat'),'') = ''
     or coalesce(trim(p->>'pic'),'') = '' or coalesce(trim(p->>'wa'),'') = '' then
    raise exception 'Data wajib belum lengkap';
  end if;
  if v_tgl < public.hari_ini() then raise exception 'Tanggal sudah lewat'; end if;
  v_kuota := public.kuota_maks(v_tgl); v_min := public.kuota_min(v_tgl);
  if jsonb_typeof(p->'program') <> 'array' or jsonb_array_length(p->'program') = 0 then
    raise exception 'Pilih minimal satu program';
  end if;
  if exists (select 1 from jsonb_array_elements(p->'program') x where coalesce((x->>'pax')::integer, 0) < 1) then
    raise exception 'Jumlah peserta tiap program minimal 1';
  end if;
  select sum((x->>'pax')::integer) into v_total from jsonb_array_elements(p->'program') x;
  if v_total < v_min then raise exception 'Jumlah peserta minimal % per pengajuan pada tanggal ini', v_min; end if;
  if v_total > v_kuota then raise exception 'Total peserta maksimal % pada tanggal ini', v_kuota; end if;
  select count(*) into v_n from bookings where wa = p->>'wa' and status = 'pending' and created_at > now() - interval '24 hours';
  if v_n >= 3 then raise exception 'Terlalu banyak pengajuan dari nomor ini. Hubungi admin lewat WhatsApp.'; end if;
  if exists (select 1 from date_rules where tanggal = v_tgl) then raise exception 'Tanggal tersebut tidak tersedia'; end if;
  select coalesce(sum(pax),0) into v_terpakai from bookings where tanggal = v_tgl and status = 'deal' and pembayaran <> 'dibatalkan';
  if v_terpakai + v_total > v_kuota then raise exception 'Sisa kuota tanggal tersebut % peserta', v_kuota - v_terpakai; end if;

  insert into bookings (lembaga, alamat, pic, wa, jenjang, email, catatan, pax, tanggal)
  values (trim(p->>'lembaga'), trim(p->>'alamat'), trim(p->>'pic'), p->>'wa', p->>'jenjang',
          nullif(trim(coalesce(p->>'email','')),''), nullif(trim(coalesce(p->>'catatan','')),''), v_total, v_tgl)
  returning id into v_id;
  insert into booking_programs (booking_id, slug, nama, harga, pax)
  select v_id, x->>'slug', x->>'nama', (x->>'harga')::integer, (x->>'pax')::integer from jsonb_array_elements(p->'program') x;
  return v_id;
end $$;
revoke all on function public.ajukan_booking(jsonb) from public, anon, authenticated;
grant execute on function public.ajukan_booking(jsonb) to service_role;

-- Admin: menyetujui = cek kuota (terkunci per tanggal), terbitkan kode, potong kuota
create or replace function public.setujui_booking(bid uuid) returns text
language plpgsql security definer set search_path = public as $$
declare b bookings%rowtype; v_terpakai integer; v_seq integer; v_kode text; v_kuota integer;
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  select * into b from bookings where id = bid for update;
  if not found then raise exception 'Booking tidak ditemukan'; end if;
  if b.status <> 'pending' then raise exception 'Booking ini sudah diproses'; end if;
  perform pg_advisory_xact_lock(hashtext('kuota-' || b.tanggal::text));
  v_kuota := public.kuota_maks(b.tanggal);
  if exists (select 1 from date_rules where tanggal = b.tanggal) then raise exception 'Tanggal sedang ditandai penuh atau tutup'; end if;
  select coalesce(sum(pax),0) into v_terpakai from bookings where tanggal = b.tanggal and status = 'deal' and pembayaran <> 'dibatalkan';
  if v_terpakai + b.pax > v_kuota then raise exception 'Kuota tidak cukup: sisa % peserta', v_kuota - v_terpakai; end if;
  select count(*) + 1 into v_seq from bookings where tanggal = b.tanggal and kode is not null;
  v_kode := 'AE-' || to_char(b.tanggal, 'YYYYMMDD') || '-' || lpad(v_seq::text, 3, '0');
  update bookings set status = 'deal', kode = v_kode, approved_at = now() where id = bid;
  insert into payment_log (booking_id, status, catatan) values (bid, 'belum_bayar', 'Disetujui admin');
  return v_kode;
end $$;

create or replace function public.tolak_booking(bid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  update bookings set status = 'ditolak' where id = bid and status = 'pending';
  if not found then raise exception 'Hanya permintaan berstatus pending yang bisa ditolak'; end if;
end $$;

create or replace function public.ubah_pembayaran(bid uuid, st text, cat text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  if st not in ('belum_bayar','dp','lunas','dibatalkan') then raise exception 'Status pembayaran tidak valid'; end if;
  update bookings set pembayaran = st, catatan_bayar = nullif(trim(coalesce(cat,'')),'') where id = bid and status = 'deal';
  if not found then raise exception 'Hanya booking Deal yang bisa diubah status bayarnya'; end if;
  insert into payment_log (booking_id, status, catatan) values (bid, st, nullif(trim(coalesce(cat,'')),''));
end $$;

create or replace function public.atur_tanggal(tgl date, st text, cat text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  if st = 'tersedia' then delete from date_rules where tanggal = tgl;
  elsif st in ('full','unavailable') then
    insert into date_rules (tanggal, status, catatan) values (tgl, st, nullif(trim(coalesce(cat,'')),''))
    on conflict (tanggal) do update set status = excluded.status, catatan = excluded.catatan;
  else raise exception 'Status tanggal tidak valid'; end if;
end $$;

revoke all on function public.setujui_booking(uuid), public.tolak_booking(uuid), public.ubah_pembayaran(uuid,text,text), public.atur_tanggal(date,text,text) from public, anon;
grant execute on function public.setujui_booking(uuid), public.tolak_booking(uuid), public.ubah_pembayaran(uuid,text,text), public.atur_tanggal(date,text,text) to authenticated;

-- Admin: batas umum (berlaku semua tanggal yang tidak punya aturan khusus)
create or replace function public.atur_kuota_global(p_maks integer, p_min integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  if p_maks is null or p_maks < 1 or p_maks > 100000 then raise exception 'Batas maksimal harus antara 1 dan 100000'; end if;
  if p_min is null or p_min < 1 then raise exception 'Batas minimal harus 1 atau lebih'; end if;
  if p_min > p_maks then raise exception 'Batas minimal tidak boleh lebih besar dari batas maksimal'; end if;
  insert into pengaturan (nama, nilai) values ('kuota_harian', p_maks), ('minimal_pesanan', p_min)
  on conflict (nama) do update set nilai = excluded.nilai;
end $$;

-- Admin: batas khusus untuk satu tanggal. Kedua nilai kosong = hapus aturan khusus.
create or replace function public.atur_kuota_tanggal(tgl date, p_maks integer, p_min integer, cat text) returns void
language plpgsql security definer set search_path = public as $$
declare ef_maks integer; ef_min integer;
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  if p_maks is null and p_min is null then delete from aturan_kuota where tanggal = tgl; return; end if;
  ef_maks := coalesce(p_maks, public.kuota_maks()); ef_min := coalesce(p_min, public.kuota_min());
  if p_maks is not null and (p_maks < 1 or p_maks > 100000) then raise exception 'Batas maksimal harus antara 1 dan 100000'; end if;
  if p_min is not null and p_min < 1 then raise exception 'Batas minimal harus 1 atau lebih'; end if;
  if ef_min > ef_maks then raise exception 'Batas minimal (%) tidak boleh lebih besar dari batas maksimal (%)', ef_min, ef_maks; end if;
  insert into aturan_kuota (tanggal, maks, min, catatan) values (tgl, p_maks, p_min, nullif(trim(coalesce(cat,'')),''))
  on conflict (tanggal) do update set maks = excluded.maks, min = excluded.min, catatan = excluded.catatan;
end $$;
revoke all on function public.atur_kuota_global(integer, integer), public.atur_kuota_tanggal(date, integer, integer, text) from public, anon;
grant execute on function public.atur_kuota_global(integer, integer), public.atur_kuota_tanggal(date, integer, integer, text) to authenticated;
