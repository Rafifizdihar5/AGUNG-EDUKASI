"use server";
import { getPrograms } from "@/lib/data";
import { adaServiceRole, serviceClient } from "@/lib/supabase/admin";
import { JENJANG, KUOTA_MAKS, hariIniWIB, normalisasiWa, tanggalPanjang } from "@/lib/booking";
import { SITE } from "@/lib/site";

export interface Ringkas { lembaga: string; pic: string; program: string[]; tanggal: string; pax: number }
export type Hasil = { ok: true; waUrl: string; tersimpan: boolean; ringkas: Ringkas } | { ok: false; error: string };

const teks = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function ajukanBooking(fd: FormData): Promise<Hasil> {
  // Anti-spam: kolom jebakan harus kosong dan form tidak boleh terkirim kurang dari 3 detik
  const mulai = Number(fd.get("t0"));
  if (teks(fd, "website") || !mulai || Date.now() - mulai < 3000) return { ok: false, error: "Pengajuan tidak dapat diproses. Muat ulang halaman lalu coba lagi." };

  const lembaga = teks(fd, "lembaga"), alamat = teks(fd, "alamat"), pic = teks(fd, "pic");
  const jenjang = teks(fd, "jenjang"), email = teks(fd, "email"), catatan = teks(fd, "catatan"), tanggal = teks(fd, "tanggal");
  const pax = Number(fd.get("pax"));
  const wa = normalisasiWa(teks(fd, "wa"));
  const slugs = Array.from(new Set(fd.getAll("program").map(String)));

  if (!lembaga || !alamat || !pic) return { ok: false, error: "Nama lembaga, alamat, dan nama PIC wajib diisi." };
  if (lembaga.length > 120 || alamat.length > 300 || pic.length > 80 || catatan.length > 1000) return { ok: false, error: "Ada isian yang terlalu panjang." };
  if (!wa) return { ok: false, error: "Nomor WhatsApp PIC tidak valid. Contoh: 0822 3148 4263." };
  if (!(JENJANG as readonly string[]).includes(jenjang)) return { ok: false, error: "Pilih jenjang atau kategori." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Format email tidak valid." };
  if (!Number.isInteger(pax) || pax < 1 || pax > KUOTA_MAKS) return { ok: false, error: `Jumlah peserta harus 1 sampai ${KUOTA_MAKS}.` };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tanggal < hariIniWIB()) return { ok: false, error: "Pilih tanggal yang masih tersedia." };

  const semua = await getPrograms();
  const dipilih = slugs.map((s) => semua.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => !!p);
  if (dipilih.length === 0) return { ok: false, error: "Pilih minimal satu program." };

  let tersimpan = false;
  if (adaServiceRole()) {
    const { error } = await serviceClient().rpc("ajukan_booking", {
      p: { lembaga, alamat, pic, wa, jenjang, email, catatan, pax, tanggal, program: dipilih.map((p) => ({ slug: p.slug, nama: p.nama, harga: p.harga })) },
    });
    if (error) return { ok: false, error: error.code === "P0001" ? error.message : "Pengajuan belum bisa disimpan. Silakan coba lagi atau hubungi admin lewat WhatsApp." };
    tersimpan = true;
  }

  const ringkas: Ringkas = { lembaga, pic, program: dipilih.map((p) => p.nama), tanggal, pax };
  const pesan = `Halo Agung Edukasi, saya ingin mengajukan booking.\n\nLembaga: ${lembaga}\nPIC: ${pic}\nProgram: ${ringkas.program.join(", ")}\nTanggal: ${tanggalPanjang(tanggal)}\nJumlah peserta: ${pax} pax\n\nMohon konfirmasinya. Terima kasih.`;
  return { ok: true, tersimpan, ringkas, waUrl: `https://wa.me/${SITE.wa}?text=${encodeURIComponent(pesan)}` };
}
