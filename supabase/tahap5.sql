-- TAHAP 5: sinkronisasi otomatis ke Google Sheets
-- Jalankan SETELAH tahap3.sql. Aman dijalankan ulang (token tidak berubah).

create table if not exists public.rahasia (nama text primary key, nilai text not null);
alter table public.rahasia enable row level security;   -- tanpa policy: tidak terbaca lewat API
insert into public.rahasia (nama, nilai) values ('token_sheet', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
on conflict (nama) do nothing;

-- Dipanggil oleh Google Apps Script. Hanya mengembalikan data jika token cocok.
create or replace function public.rekap_booking(token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if token is null or token <> (select nilai from public.rahasia where nama = 'token_sheet') then
    raise exception 'Token tidak valid';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', b.id, 'kode', b.kode, 'status', b.status, 'tanggal', b.tanggal, 'lembaga', b.lembaga, 'jenjang', b.jenjang,
      'pic', b.pic, 'wa', b.wa,
      'program', (select string_agg(p.nama || ' (' || coalesce(p.pax, b.pax) || ')', '; ' order by p.nama) from booking_programs p where p.booking_id = b.id),
      'pax', b.pax, 'pembayaran', b.pembayaran, 'catatan_bayar', b.catatan_bayar, 'dibuat', b.created_at
    ) order by b.tanggal, b.created_at) from bookings b
  ), '[]'::jsonb);
end $$;
grant execute on function public.rekap_booking(text) to anon, authenticated;

-- Cara mengambil token untuk Apps Script:
--   select nilai from public.rahasia where nama = 'token_sheet';
-- Untuk mengganti token (misal bocor): delete from public.rahasia where nama = 'token_sheet'; lalu jalankan ulang file ini.
