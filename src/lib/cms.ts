// Konfigurasi CMS: satu definisi dipakai form admin, validasi, dan penyimpanan.
export type Tipe = "text" | "textarea" | "select" | "number" | "checkbox" | "file" | "video" | "slug" | "date";
export interface Field {
  name: string; label: string; tipe: Tipe; wajib?: boolean; opsi?: string[]; bantuan?: string;
  kolomUrl?: string;                 // untuk tipe file: kolom tujuan URL foto
  wajibJika?: [string, string];      // wajib bila field lain bernilai tertentu
  baris?: number; awal?: string;
}
export interface Jenis {
  kunci: string; tabel: string; judul: string; deskripsi: string; fields: Field[];
  kolom: [string, string][]; tampil: string; urut: { kolom: string; naik: boolean }[]; bisaImpor?: boolean;
}

const SENTUH = "Tampilkan di website";
export const CMS: Record<string, Jenis> = {
  galeri: {
    kunci: "galeri", tabel: "galeri", judul: "Galeri", deskripsi: "Foto dan video dokumentasi kegiatan.",
    kolom: [["judul", "Judul"], ["jenis", "Jenis"]], tampil: "tampil", urut: [{ kolom: "urutan", naik: true }, { kolom: "created_at", naik: false }],
    fields: [
      { name: "jenis", label: "Jenis", tipe: "select", opsi: ["foto", "video"], wajib: true, awal: "foto" },
      { name: "judul", label: "Judul", tipe: "text", wajib: true },
      { name: "keterangan", label: "Keterangan (opsional)", tipe: "textarea", baris: 2 },
      { name: "foto", label: "Foto", tipe: "file", kolomUrl: "foto_url", wajibJika: ["jenis", "foto"], bantuan: "Wajib bila jenis Foto. JPG, PNG, atau WebP, maks. 3 MB." },
      { name: "video_link", label: "Tautan video", tipe: "video", wajibJika: ["jenis", "video"], bantuan: "Wajib bila jenis Video. Tempel tautan YouTube, Google Drive, atau file .mp4." },
      { name: "urutan", label: "Urutan tampil", tipe: "number", awal: "0" },
      { name: "tampil", label: SENTUH, tipe: "checkbox", awal: "1" },
    ],
  },
  testimoni: {
    kunci: "testimoni", tabel: "testimoni", judul: "Testimoni", deskripsi: "Testimoni tulisan dan video, termasuk video recap kegiatan.",
    kolom: [["nama", "Nama / judul"], ["lembaga", "Lembaga"], ["bentuk", "Bentuk"]], tampil: "tampil", urut: [{ kolom: "urutan", naik: true }, { kolom: "created_at", naik: false }], bisaImpor: true,
    fields: [
      { name: "bentuk", label: "Bentuk", tipe: "select", opsi: ["tulisan", "video"], wajib: true, awal: "tulisan" },
      { name: "kategori", label: "Kategori", tipe: "select", opsi: ["testimoni", "recap"], wajib: true, awal: "testimoni", bantuan: "Recap tampil dengan label Recap." },
      { name: "nama", label: "Nama (tulisan) atau judul (video)", tipe: "text", wajib: true },
      { name: "lembaga", label: "Lembaga", tipe: "text" },
      { name: "isi", label: "Isi testimoni", tipe: "textarea", baris: 4, wajibJika: ["bentuk", "tulisan"], bantuan: "Wajib bila bentuk Tulisan. Disarankan maksimal sekitar 300 karakter." },
      { name: "video_link", label: "Tautan video", tipe: "video", wajibJika: ["bentuk", "video"], bantuan: "Wajib bila bentuk Video. YouTube, Google Drive, atau .mp4." },
      { name: "urutan", label: "Urutan tampil", tipe: "number", awal: "0" },
      { name: "tampil", label: SENTUH, tipe: "checkbox", awal: "1" },
    ],
  },
  artikel: {
    kunci: "artikel", tabel: "artikel", judul: "Artikel", deskripsi: "Artikel edukasi untuk SEO organik.",
    kolom: [["judul", "Judul"], ["tanggal", "Tanggal"]], tampil: "terbit", urut: [{ kolom: "tanggal", naik: false }, { kolom: "created_at", naik: false }],
    fields: [
      { name: "judul", label: "Judul", tipe: "text", wajib: true },
      { name: "slug", label: "Slug (alamat URL)", tipe: "slug", wajib: true, bantuan: "Huruf kecil, angka, dan tanda hubung. Contoh: manfaat-outing-class. Jangan diubah setelah terbit." },
      { name: "ringkas", label: "Ringkasan (untuk daftar dan Google)", tipe: "textarea", baris: 2, wajib: true },
      { name: "isi", label: "Isi artikel", tipe: "textarea", baris: 14, wajib: true, bantuan: "Pisahkan paragraf dengan baris kosong. ## Judul bagian, ### Sub judul, - daftar, **tebal**, [teks](https://tautan)." },
      { name: "gambar", label: "Gambar sampul (opsional)", tipe: "file", kolomUrl: "gambar_url", bantuan: "JPG, PNG, atau WebP, maks. 3 MB." },
      { name: "tanggal", label: "Tanggal terbit", tipe: "date", wajib: true },
      { name: "terbit", label: "Terbitkan (tampil di website)", tipe: "checkbox" },
    ],
  },
  mitra: {
    kunci: "mitra", tabel: "mitra", judul: "Mitra dan klien", deskripsi: "Logo instansi mitra dan sekolah yang pernah bersama kami.",
    kolom: [["nama", "Nama"], ["jenis", "Jenis"]], tampil: "tampil", urut: [{ kolom: "urutan", naik: true }, { kolom: "nama", naik: true }], bisaImpor: true,
    fields: [
      { name: "nama", label: "Nama lembaga", tipe: "text", wajib: true },
      { name: "jenis", label: "Jenis", tipe: "select", opsi: ["instansi", "sekolah"], wajib: true, awal: "sekolah" },
      { name: "logo", label: "Logo", tipe: "file", kolomUrl: "logo_url", wajib: true, bantuan: "PNG atau WebP berlatar putih atau transparan, lebar minimal 400 px, maks. 3 MB." },
      { name: "urutan", label: "Urutan tampil", tipe: "number", awal: "0" },
      { name: "tampil", label: SENTUH, tipe: "checkbox", awal: "1" },
    ],
  },
};

/** Mengenali tautan video dan menghasilkan jenis serta ID-nya. */
export function parseVideo(link: string): { tipe: "youtube" | "drive" | "mp4"; id: string } | null {
  let u: URL;
  try { u = new URL(link.trim()); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const h = u.hostname.replace(/^www\./, "");
  if (h === "youtu.be") { const id = u.pathname.slice(1).split("/")[0]; return /^[\w-]{6,20}$/.test(id) ? { tipe: "youtube", id } : null; }
  if (h.endsWith("youtube.com")) {
    const id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1] ?? "";
    return /^[\w-]{6,20}$/.test(id) ? { tipe: "youtube", id } : null;
  }
  if (h === "drive.google.com") { const id = u.pathname.match(/\/file\/d\/([\w-]+)/)?.[1] ?? u.searchParams.get("id") ?? ""; return id ? { tipe: "drive", id } : null; }
  if (/\.mp4$/i.test(u.pathname)) return { tipe: "mp4", id: u.toString() };
  return null;
}

export const embedSrc = (tipe: string, id: string) =>
  tipe === "youtube" ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : tipe === "drive" ? `https://drive.google.com/file/d/${id}/preview` : id;
