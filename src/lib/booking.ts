/** Nilai cadangan. Angka resmi diambil dari database (tabel pengaturan, fungsi kuota_maks). */
export const KUOTA_MAKS = 1000;
export const JENJANG = ["PAUD/TK", "SD/MI", "SMP/MTs", "SMA/SMK", "Mahasiswa", "Umum", "Komunitas", "Perusahaan"] as const;
export type StatusTanggal = "tersedia" | "full" | "unavailable";
export interface HariKuota { terpakai: number; status: StatusTanggal; maks?: number; min?: number }

/** Tanggal hari ini di Waktu Indonesia Barat, format YYYY-MM-DD */
export const hariIniWIB = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(new Date());

export function normalisasiWa(x: string): string | null {
  let d = x.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1); else if (d.startsWith("8")) d = "62" + d;
  return /^62\d{8,13}$/.test(d) ? d : null;
}

export const tanggalPanjang = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z"));

export const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const tambahHari = (iso: string, n: number) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
