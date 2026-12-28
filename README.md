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

# Tahap 3: Kalender, kuota, booking, dan persetujuan

## Setup (sekali, setelah Tahap 2 jalan)
1. Supabase > SQL Editor > New query > tempel isi `supabase/tahap3.sql` > Run.
2. Supabase > Project Settings > API: salin **service_role / secret key**. Kunci ini RAHASIA.
3. Vercel > Settings > Environment Variables: tambah `SUPABASE_SERVICE_ROLE_KEY` (jangan pakai awalan NEXT_PUBLIC dan jangan dibagikan), lalu Redeploy.

Tanpa kunci itu, form booking tetap jalan dalam mode demo (tidak menyimpan, langsung ke WhatsApp).

## Aturan bisnis yang dijaga database
- Maksimal 1.000 peserta per tanggal (ubah angkanya di tabel `pengaturan`, baris `kuota_harian`). Jumlah peserta diisi per program dan dijumlahkan. Hanya booking berstatus **Deal** (dan belum "Dibatalkan") yang memotong kuota.
- Pengajuan dari form masuk **Antrean (pending)** dan tidak mengunci kuota.
- **Setujui** mengecek kuota (dengan penguncian per tanggal agar tidak bentrok), menerbitkan kode `AE-YYYYMMDD-001`, lalu memindahkan ke Booking Deal.
- Status pembayaran: Belum bayar, DP, Lunas, Dibatalkan, lengkap dengan riwayat waktu. "Dibatalkan" membebaskan kuota.
- Tanggal bisa ditandai Penuh atau Tutup dari `/admin/kalender`.
- Data kontak PIC tidak bisa dibaca publik. Publik hanya mendapat angka kuota per tanggal.
- Anti-spam: kolom jebakan, jeda minimal 3 detik, dan maksimal 3 pengajuan pending per nomor WhatsApp per 24 jam.

## Jika dashboard menampilkan "Application error"
1. Buka `/admin/diagnosa` (setelah login) dan perbaiki item bertanda ✗ dari atas ke bawah.
2. Variabel berawalan `NEXT_PUBLIC_` ditanam saat build. Setelah mengubahnya di Vercel, wajib **Redeploy**.
3. Penyebab pasti ada di Vercel > Logs > Runtime. Cari kode digest yang tampil di layar.

# Pembaruan: peserta per program, kapasitas 1.000, admin tambahan

## Yang perlu dijalankan
1. Supabase > SQL Editor > jalankan ulang `supabase/tahap3.sql` (aman diulang; data lama tetap ada). Ini menambah kolom peserta per program dan mengubah kapasitas harian menjadi 1.000.
2. Upload kode terbaru ke GitHub, Vercel akan deploy otomatis.

## Mengubah kapasitas harian
Tabel `pengaturan`, baris `kuota_harian`. Contoh: `update public.pengaturan set nilai = 800 where nama = 'kuota_harian';`

## Menambah admin dashboard (butuh EMAIL, bukan nomor telepon)
1. Supabase > Authentication > Users > Add user (email + kata sandi, centang Auto Confirm).
2. SQL Editor: `insert into public.admins (email) values ('email-admin-baru@gmail.com');`

## Kontak WhatsApp admin tambahan
Diatur di `src/lib/site.ts` pada `adminTambahan` (saat ini Rafif, 0812 5203 9429).

# Tahap 4: CMS, statistik, dan ekspor

## Setup
1. Supabase > SQL Editor > jalankan `supabase/tahap4.sql` (setelah schema.sql dan tahap3.sql). Aman diulang.
2. Upload kode ke GitHub, Vercel deploy otomatis. Tidak ada variabel baru.
3. Masuk `/admin/konten`. Untuk **Mitra** dan **Testimoni**, klik **Impor data awal** agar logo dan video yang sekarang tampil bisa diedit dari dashboard.

## Yang bisa dikelola dari dashboard (`/admin/konten`)
- **Galeri**: foto (unggah) dan video (tempel tautan YouTube, Google Drive, atau .mp4).
- **Testimoni**: tulisan atau video, dengan kategori Testimoni atau Recap.
- **Artikel**: judul, slug, ringkasan, isi, gambar sampul, status Terbit/Draf. Format isi: paragraf dipisah baris kosong, `## Judul`, `### Sub judul`, `- daftar`, `**tebal**`, `[teks](https://tautan)`.
- **Mitra**: logo instansi dan sekolah (unggah).
- **Visi dan misi**: teks halaman Tentang Kami.

Selama tabel masih kosong, website memakai data bawaan (logo dan video dari Drive), jadi tidak ada halaman yang kosong.

## Statistik dan ekspor (`/admin`)
Ringkasan jumlah permintaan, booking Deal, total peserta, peserta per bulan, dan status pembayaran. Tombol ekspor Excel (dua lembar: Booking dan Rekap Bulanan) atau CSV.

## Halaman publik baru
`/galeri` (dengan pratinjau foto dan video), `/testimoni`, `/artikel`, `/artikel/[slug]` (dengan data terstruktur Article untuk SEO). Semua masuk `sitemap.xml`.

# Tahap 5: Google Sheet otomatis, tiga admin, dan batas peserta

## 1. Batas peserta (maksimal dan minimal)
Jalankan ulang `supabase/tahap3.sql` (aman diulang). Lalu atur dari dashboard di **Batas peserta** (`/admin/pengaturan`):
- Batas umum: maksimal peserta per hari dan minimal peserta per pengajuan (total semua program).
- Aturan khusus tanggal: batas berbeda untuk tanggal tertentu. Kosongkan kolom untuk memakai batas umum, kosongkan keduanya untuk menghapus aturan.
Kalender dan form booking di website otomatis mengikuti batas ini, termasuk menonaktifkan tanggal yang tidak memenuhi minimal.

## 2. Google Sheet yang terisi otomatis
1. Jalankan `supabase/tahap5.sql`, lalu: `select nilai from public.rahasia where nama = 'token_sheet';` dan salin hasilnya.
2. Buka spreadsheet Rekap Booking Agung Edukasi, menu Ekstensi, Apps Script. Tempel isi `apps-script/sinkron-sheet.gs`.
3. Setelan Project, Properti Skrip: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (sama dengan di Vercel), `TOKEN_SHEET` (dari langkah 1).
4. Jalankan fungsi `pasang`, setujui izinnya. Data masuk tiap 1 menit. Menu Agung Edukasi, Sinkron sekarang, untuk memperbarui langsung.
Kolom TEAM 1, 2, 3 diisi manual lewat dropdown (ALL TEAM, HUDA, SIS, LINA, PUTRI, VITA, RIZKA, FANI, RAFIF) dan tidak tertimpa sinkronisasi.
Mengganti token (jika bocor): `delete from public.rahasia where nama = 'token_sheet';` lalu jalankan ulang tahap5.sql dan perbarui TOKEN_SHEET.

## 3. Admin WhatsApp
Diatur di `src/lib/site.ts` (`ADMIN`): Admin 1 Huda, Admin 2 Lina, Admin 3 Rafif. Setelah pengajuan terkirim, pemesan memilih admin. Tanpa pilihan, otomatis ke Admin 1 setelah 10 detik.

# Pembaruan dashboard: ringkasan grafis dan rekap ke Google Sheets
- `/admin` kini menampilkan grafik lingkaran (status pengajuan, status pembayaran, jenjang pemesan), grafik peserta per bulan, program terlaris, dan keterisian kuota 14 hari ke depan. Tersedia filter periode: Semua waktu, Tahun ini, Bulan ini (menurut tanggal kegiatan). Booking Deal berstatus Dibatalkan tidak dihitung sebagai peserta.
- Unduhan Excel diganti tautan ke Google Sheets yang terhubung otomatis. CSV tetap tersedia. Alamat sheet ada di `src/lib/site.ts` (`rekapSheetUrl`), bisa diganti lewat variabel `NEXT_PUBLIC_REKAP_SHEET_URL`.

# Perapian tampilan (unslop + frontend-design)
- Teks: peran warna tetap `text-sub` (sekunder) dan `text-mute` (redup), keduanya lulus kontras AA. Bobot huruf maksimal 600.
- Kartu program tanpa foto tidak lagi memakai kotak gradien. Foto muncul otomatis bila ada (`FOTO_ADA` di `src/lib/programs.ts` atau unggah dari dashboard).
- Gerak hanya dipakai bila bermakna: masuknya hero, pembuka jendela, dan hitung mundur. Efek tilt, magnet, parallax, count-up, marquee, dan scroll-reveal dihapus.
- Bagian testimoni tidak ditampilkan bila belum ada isinya.
