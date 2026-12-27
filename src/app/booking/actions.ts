"use server";
import { getPrograms } from "@/lib/data";
import { adaServiceRole, serviceClient } from "@/lib/supabase/admin";
import { JENJANG, KUOTA_MAKS, hariIniWIB, normalisasiWa, tanggalPanjang } from "@/lib/booking";
import { ADMIN, waLinkKe } from "@/lib/site";

export interface Ringkas { lembaga: string; pic: string; program: { nama: string; pax: number }[]; total: number; tanggal: string }
export interface TujuanWa { no: number; nama: string; tampil: string; url: string }
export type Hasil = { ok: true; tujuan: TujuanWa[]; tersimpan: boolean; ringkas: Ringkas } | { ok: false; error: string };

const teks = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function ajukanBooking(fd: FormData): Promise<Hasil> {
  // Anti-spam: kolom jebakan harus kosong dan form tidak boleh terkirim kurang dari 3 detik
  const mulai = Number(fd.get("t0"));
  if (teks(fd, "website") || !mulai || Date.now() - mulai < 3000) return { ok: false, error: "Pengajuan tidak dapat diproses. Muat ulang halaman lalu coba lagi." };

  const lembaga = teks(fd, "lembaga"), alamat = teks(fd, "alamat"), pic = teks(fd, "pic");
  const jenjang = teks(fd, "jenjang"), email = teks(fd, "email"), catatan = teks(fd, "catatan"), tanggal = teks(fd, "tanggal");
  const wa = normalisasiWa(teks(fd, "wa"));
  const slugs = Array.from(new Set(fd.getAll("program").map(String)));

  if (!lembaga || !alamat || !pic) return { ok: false, error: "Nama lembaga, alamat, dan nama PIC wajib diisi." };
  if (lembaga.length > 120 || alamat.length > 300 || pic.length > 80 || catatan.length > 1000) return { ok: false, error: "Ada isian yang terlalu panjang." };
  if (!wa) return { ok: false, error: "Nomor WhatsApp PIC tidak valid. Contoh: 0822 3148 4263." };
  if (!(JENJANG as readonly string[]).includes(jenjang)) return { ok: false, error: "Pilih jenjang atau kategori." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Format email tidak valid." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || tanggal < hariIniWIB()) return { ok: false, error: "Pilih tanggal yang masih tersedia." };

  const semua = await getPrograms();
  const dipilih = slugs.map((s) => semua.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => !!p)
    .map((p) => ({ p, pax: Number(fd.get(`pax_${p.slug}`)) }));
  if (dipilih.length === 0) return { ok: false, error: "Pilih minimal satu program." };
  if (dipilih.some((d) => !Number.isInteger(d.pax) || d.pax < 1)) return { ok: false, error: "Isi jumlah peserta (minimal 1) untuk setiap program." };
  const total = dipilih.reduce((a, d) => a + d.pax, 0);
  if (!adaServiceRole() && total > KUOTA_MAKS) return { ok: false, error: `Total peserta ${total} melebihi batas ${KUOTA_MAKS} per hari.` };

  let tersimpan = false;
  if (adaServiceRole()) {
    const { error } = await serviceClient().rpc("ajukan_booking", {
      p: { lembaga, alamat, pic, wa, jenjang, email, catatan, tanggal, program: dipilih.map((d) => ({ slug: d.p.slug, nama: d.p.nama, harga: d.p.harga, pax: d.pax })) },
    });
    if (error) {
      if (error.code === "P0001") return { ok: false, error: error.message };
      console.error("[ajukan_booking] gagal:", error.code, error.message, error.hint ?? "");
      return { ok: false, error: `Pengajuan belum bisa disimpan (kode galat: ${error.code || "KUNCI"}). Silakan coba lagi atau hubungi admin lewat WhatsApp.` };
    }
    tersimpan = true;
  }

  const ringkas: Ringkas = { lembaga, pic, total, tanggal, program: dipilih.map((d) => ({ nama: d.p.nama, pax: d.pax })) };
  const pesan = `Halo Agung Edukasi, saya ingin mengajukan booking.\n\nLembaga: ${lembaga}\nPIC: ${pic}\nTanggal: ${tanggalPanjang(tanggal)}\n\nProgram dan peserta:\n${ringkas.program.map((r) => `- ${r.nama}: ${r.pax} pax`).join("\n")}\nTotal peserta: ${total} pax\n\nMohon konfirmasinya. Terima kasih.`;
  return { ok: true, tersimpan, ringkas, tujuan: ADMIN.map((a) => ({ no: a.no, nama: a.nama, tampil: a.tampil, url: waLinkKe(a.wa, pesan) })) };
}
