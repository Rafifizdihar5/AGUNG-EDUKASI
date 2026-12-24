import { createClient } from "@supabase/supabase-js";
import { PROGRAMS, type Program, type Kategori } from "./programs";

interface Row {
  id: string; slug: string; nama: string; kategori: Kategori; harga: number; durasi: string; lokasi: string; jenis: string;
  ringkas: string; aktivitas: string[]; catatan: string[]; foto_url: string | null; published: boolean; urutan: number;
}

export const dariRow = (r: Row): Program => ({
  id: r.id, slug: r.slug, nama: r.nama, kategori: r.kategori, harga: r.harga, durasi: r.durasi, lokasi: r.lokasi, jenis: r.jenis,
  ringkas: r.ringkas, aktivitas: r.aktivitas, catatan: r.catatan, fotoUrl: r.foto_url ?? undefined, published: r.published, urutan: r.urutan,
});

/** Baca program terbit. Jika Supabase belum diatur atau kosong, pakai data bawaan di programs.ts. */
export async function getPrograms(): Promise<Program[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return PROGRAMS;
  try {
    const sb = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await sb.from("programs").select("*").eq("published", true).order("urutan").order("nama");
    if (error || !data || data.length === 0) return PROGRAMS;
    return (data as Row[]).map(dariRow);
  } catch { return PROGRAMS; }
}

export async function getProgram(slug: string) {
  return (await getPrograms()).find((x) => x.slug === slug);
}
