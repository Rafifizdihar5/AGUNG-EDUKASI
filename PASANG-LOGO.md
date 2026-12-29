# Memasang logo Agung Education (untuk versi desain 5b)

## 1. Salin file ke proyek
| File di paket ini | Salin ke |
|---|---|
| `public/logo.webp` | `public/logo.webp` |
| `src/app/logo/icon.png` | `src/app/logo/icon.png` |
| `src/app/logo/apple-icon.png` | `src/app/logo/apple-icon.png` |
| `src/app/logo/favicon.ico` | `src/app/favicon.ico` |

Tiga file di `src/app/logo` otomatis dikenali Next.js sebagai ikon tab browser dan ikon layar utama iPhone. Tidak perlu mengubah kode lain.

## 2. Ganti fungsi Logo
Buka `src/components/Header.tsx`. Cari fungsi `export function logo()` dan ganti seluruhnya dengan:

```tsx
export function logo() {
  return (
    <span className="flex items-center gap-2.5 font-display font-black text-laut">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.webp" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full" />
      <span className="text-lg leading-none">Agung Edukasi</span>
    </span>
  );
}
```
Footer memakai fungsi yang sama, jadi logo di footer ikut berubah. `alt` sengaja kosong karena nama sudah tertulis di sebelahnya.

## 3. Deploy
Upload ke GitHub, Vercel akan deploy otomatis. Jika tab browser masih menampilkan ikon lama, muat ulang paksa (Ctrl+Shift+R).
