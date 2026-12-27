import { createClient } from "@supabase/supabase-js";
import { MITRA } from "./mitra";
import { TULISAN, VIDEO, type Tulisan, type VideoTesti } from "./testimoni";
import { driveImg } from "./drive";

export interface MitraView { nama: string; jenis: "instansi" | "sekolah"; logo: string }
export interface GaleriView { id: string; jenis: "foto" | "video"; judul: string; keterangan?: string; fotoUrl?: string; videoTipe?: string; videoId?: string }
export interface ArtikelView { slug: string; judul: string; ringkas: string; isi: string; gambarUrl?: string; tanggal: string }

function klien() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}
async function ambil<T>(f: (sb: NonNullable<ReturnType<typeof klien>>) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[] | null> {
  const sb = klien(); if (!sb) return null;
  try { const { data, error } = await f(sb); return error || !data ? null : data; } catch { return null; }
}

export async function getMitra(): Promise<MitraView[]> {
  const rows = await ambil<any>((sb) => sb.from("mitra").select("*").eq("tampil", true).order("urutan").order("nama"));
  if (rows && rows.length) return rows.map((r) => ({ nama: r.nama, jenis: r.jenis, logo: r.logo_url }));
  return MITRA.map((m) => ({ nama: m.nama, jenis: m.jenis, logo: driveImg(m.driveId, 300) }));
}

export async function getTestimoni(): Promise<{ tulisan: Tulisan[]; video: VideoTesti[] }> {
  const rows = await ambil<any>((sb) => sb.from("testimoni").select("*").eq("tampil", true).order("urutan").order("created_at", { ascending: false }));
  if (rows && rows.length) {
    return {
      tulisan: rows.filter((r) => r.bentuk === "tulisan").map((r) => ({ nama: r.nama, lembaga: r.lembaga ?? "", isi: r.isi })),
      video: rows.filter((r) => r.bentuk === "video").map((r) => ({ judul: r.nama, lembaga: r.lembaga ?? "", jenis: r.kategori, tipe: r.video_tipe, id: r.video_id })),
    };
  }
  return { tulisan: TULISAN, video: VIDEO };
}

export async function getGaleri(): Promise<GaleriView[]> {
  const rows = await ambil<any>((sb) => sb.from("galeri").select("*").eq("tampil", true).order("urutan").order("created_at", { ascending: false }));
  return (rows ?? []).map((r) => ({ id: r.id, jenis: r.jenis, judul: r.judul, keterangan: r.keterangan ?? undefined, fotoUrl: r.foto_url ?? undefined, videoTipe: r.video_tipe ?? undefined, videoId: r.video_id ?? undefined }));
}

const keArtikel = (r: any): ArtikelView => ({ slug: r.slug, judul: r.judul, ringkas: r.ringkas, isi: r.isi, gambarUrl: r.gambar_url ?? undefined, tanggal: r.tanggal });
export async function getArtikel(): Promise<ArtikelView[]> {
  const rows = await ambil<any>((sb) => sb.from("artikel").select("*").eq("terbit", true).order("tanggal", { ascending: false }));
  return (rows ?? []).map(keArtikel);
}
export async function getArtikelBySlug(slug: string) { return (await getArtikel()).find((a) => a.slug === slug); }

const VISI_AWAL = "Membawa ruang kelas ke dunia nyata agar belajar terasa hidup dan tak terlupakan.";
const MISI_AWAL = [
  "Menghubungkan teori di kelas dengan eksplorasi langsung di alam, industri, dan sejarah.",
  "Merancang outing class lintas bidang yang bikin siswa penasaran, aktif, dan bebas bosan.",
  "Mendampingi setiap kegiatan dengan standar aman dan praktis yang memudahkan guru serta sekolah.",
];
export async function getTeks(): Promise<{ visi: string; misi: string[] }> {
  const rows = await ambil<any>((sb) => sb.from("konten_situs").select("*"));
  const peta = new Map((rows ?? []).map((r) => [r.kunci, r.nilai as string]));
  const misi = (peta.get("misi") ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  return { visi: peta.get("visi")?.trim() || VISI_AWAL, misi: misi.length ? misi : MISI_AWAL };
}

export async function getKuotaUmum(): Promise<{ maks: number; min: number }> {
  const sb = klien();
  if (!sb) return { maks: 1000, min: 1 };
  try {
    const [a, b] = await Promise.all([sb.rpc("kuota_maks"), sb.rpc("kuota_min")]);
    return { maks: typeof a.data === "number" ? a.data : 1000, min: typeof b.data === "number" ? b.data : 1 };
  } catch { return { maks: 1000, min: 1 }; }
}
