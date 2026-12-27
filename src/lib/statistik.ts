// Perhitungan statistik dashboard. Fungsi murni agar mudah diuji.
export interface BarisBooking {
  tanggal: string; pax: number; status: "pending" | "deal" | "ditolak"; pembayaran: string; jenjang: string;
  booking_programs?: { nama: string; pax: number | null }[];
}
export type Periode = "semua" | "tahun" | "bulan";
export interface Irisan { kunci: string; label: string; nilai: number; warna: string }

export const WARNA = {
  bayar: { belum_bayar: "#94A3B8", dp: "#F59E0B", lunas: "#10B981", dibatalkan: "#EF4444" } as Record<string, string>,
  status: { pending: "#F59E0B", deal: "#1E6BFF", ditolak: "#94A3B8" } as Record<string, string>,
  jenjang: ["#1E6BFF", "#22B8E8", "#0B2A55", "#7CC4FF", "#6366F1", "#94A3B8"],
};
const LABEL_BAYAR: Record<string, string> = { belum_bayar: "Belum bayar", dp: "DP", lunas: "Lunas", dibatalkan: "Dibatalkan" };
const LABEL_STATUS: Record<string, string> = { pending: "Antrean", deal: "Deal", ditolak: "Ditolak" };

export function hitungStatistik(semua: BarisBooking[], periode: Periode, hariIni: string) {
  const rows = semua.filter((r) => periode === "semua" || (periode === "tahun" ? r.tanggal.slice(0, 4) === hariIni.slice(0, 4) : r.tanggal.slice(0, 7) === hariIni.slice(0, 7)));
  const deal = rows.filter((r) => r.status === "deal");
  const aktif = deal.filter((r) => r.pembayaran !== "dibatalkan");

  const status: Irisan[] = ["pending", "deal", "ditolak"].map((k) => ({ kunci: k, label: LABEL_STATUS[k], nilai: rows.filter((r) => r.status === k).length, warna: WARNA.status[k] }));
  const bayar: Irisan[] = ["lunas", "dp", "belum_bayar", "dibatalkan"].map((k) => ({ kunci: k, label: LABEL_BAYAR[k], nilai: deal.filter((r) => r.pembayaran === k).length, warna: WARNA.bayar[k] }));

  const hJ = new Map<string, number>();
  aktif.forEach((r) => hJ.set(r.jenjang, (hJ.get(r.jenjang) ?? 0) + 1));
  const urut = Array.from(hJ.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const jenjang: Irisan[] = urut.slice(0, 5).map(([k, n], i) => ({ kunci: k, label: k, nilai: n, warna: WARNA.jenjang[i] }));
  const sisa = urut.slice(5).reduce((a, [, n]) => a + n, 0);
  if (sisa > 0) jenjang.push({ kunci: "lainnya", label: "Lainnya", nilai: sisa, warna: WARNA.jenjang[5] });

  const hB = new Map<string, { n: number; pax: number }>();
  aktif.forEach((r) => { const k = r.tanggal.slice(0, 7); const c = hB.get(k) ?? { n: 0, pax: 0 }; c.n++; c.pax += r.pax; hB.set(k, c); });
  const perBulan = Array.from(hB.entries()).sort(([a], [b]) => a.localeCompare(b)).slice(-8).map(([bulan, c]) => ({ bulan, ...c }));

  const hP = new Map<string, number>();
  aktif.forEach((r) => (r.booking_programs ?? []).forEach((p) => hP.set(p.nama, (hP.get(p.nama) ?? 0) + (p.pax ?? r.pax))));
  const programTop = Array.from(hP.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6).map(([nama, pax]) => ({ nama, pax }));

  return { total: rows.length, antre: status[0].nilai, deal: deal.length, aktif: aktif.length, totalPax: aktif.reduce((a, r) => a + r.pax, 0), status, bayar, jenjang, perBulan, programTop };
}
