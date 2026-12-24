# Agung Edukasi – Website (Tahap 1)

Next.js 14 (App Router) + TypeScript + Tailwind CSS.

## Jalankan lokal
    npm install
    npm run dev      # http://localhost:3000

## Deploy ke Vercel
1. Upload folder ini ke repo GitHub baru.
2. Di Vercel: Add New > Project > pilih repo > Deploy.
3. (Opsional) Tambahkan env `NEXT_PUBLIC_SITE_URL` berisi domain final untuk sitemap dan SEO.

## Yang perlu diganti nanti
- Data program: `src/lib/programs.ts` (lokasi, aktivitas, dan deskripsi masih draf; pindah ke admin di Tahap 2)
- Info kontak dan statistik: `src/lib/site.ts`
- Logo: ganti komponen `Logo` di `src/components/Header.tsx`
- Foto: ganti blok warna di `ProgramCard.tsx` dan halaman detail dengan foto program

## Foto program
1. Taruh foto di `public/program/<slug>.jpg` (contoh: `public/program/kedok-ombo.jpg`, rasio 3:2, lebar min. 1200 px, di bawah 400 KB).
2. Tambahkan slug-nya ke `FOTO_ADA` di `src/lib/programs.ts`.
Program tanpa foto otomatis tampil sebagai sampul tipografi biru.

## Testimoni
Isi `src/lib/testimoni.ts`: `TULISAN` untuk testimoni teks, `VIDEO` untuk video (YouTube, Google Drive, atau .mp4).

# Tahap 2: Database, login admin, CRUD program

## Setup Supabase (sekali saja, sekitar 10 menit)
1. Supabase > New project (catat password database, simpan).
2. SQL Editor > New query > tempel isi `supabase/schema.sql` > ganti `GANTI_DENGAN_EMAIL_ADMIN@gmail.com` dengan email admin > Run.
3. Authentication > Users > Add user > buat user dengan email yang sama + kata sandi kuat (centang Auto Confirm).
4. Authentication > Sign In / Providers > matikan **Allow new users to sign up** (agar hanya admin yang bisa masuk).
5. Project Settings > API: salin **Project URL** dan **anon / publishable key**.
6. Vercel > Project > Settings > Environment Variables: isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`, lalu Redeploy.
7. Buka `/admin/login`, masuk, lalu di Program klik **Impor 17 program awal**.

Tanpa kunci Supabase, website tetap tampil memakai data bawaan `src/lib/programs.ts`.
Setelah program ada di database, perubahan dari admin tampil di website dalam sekitar 1 menit.

# Tahap 2.5: Pembaruan UI/UX interaktif
- Font: Nunito (judul) dan DM Sans (isi) dimuat dari Google Fonts.
- Gerak: semua animasi memakai satu keluarga easing (lihat variabel `--ease-out` di `globals.css`) dan mati otomatis bila perangkat memilih "reduced motion".
- Rencana kunjungan: pengunjung memilih beberapa program (tombol +), disimpan di perangkatnya, lalu dibawa ke halaman booking.
- Pop-up: lihat cepat program, laci rencana, notifikasi singkat, dan gelembung bantuan WhatsApp (muncul sekali per sesi).
