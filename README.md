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
