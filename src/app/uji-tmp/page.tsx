import { hitungStatistik, type BarisBooking } from "@/lib/statistik";
import { BarProgram, Donut, KolomBulanan, StripKuota } from "@/components/admin/Grafik";

const b = (tanggal: string, pax: number, status: any, pembayaran: string, jenjang: string, progs: [string, number][]): BarisBooking => ({ tanggal, pax, status, pembayaran, jenjang, booking_programs: progs.map(([nama, p]) => ({ nama, pax: p })) });
const data: BarisBooking[] = [
  b("2026-12-30", 300, "deal", "lunas", "SMP/MTs", [["Edutrain – Ketindan", 200], ["Kembang Joyo", 100]]),
  b("2026-12-31", 572, "deal", "belum_bayar", "SMP/MTs", [["Polbangtan", 100], ["Teknologi Coding/AI", 200], ["Teknologi Daur Ulang", 272]]),
  b("2027-01-02", 200, "deal", "dibatalkan", "SMP/MTs", [["Lanud Abd Saleh", 200]]),
  b("2026-12-29", 200, "deal", "belum_bayar", "Perusahaan", [["UPT", 200]]),
  b("2026-12-29", 20, "ditolak", "belum_bayar", "SMP/MTs", [["Kembang Joyo", 10]]),
  b("2027-01-14", 120, "deal", "dp", "SD/MI", [["RRI", 120]]), b("2027-01-20", 80, "deal", "lunas", "PAUD/TK", [["Kedok Ombo", 80]]),
  b("2027-02-03", 150, "deal", "lunas", "SMA/SMK", [["Teknologi Robotic", 150]]), b("2027-02-10", 60, "pending", "belum_bayar", "Komunitas", [["Explore Singhasari", 60]]),
  b("2027-03-05", 90, "deal", "lunas", "Mahasiswa", [["Edutrain – MCC", 90]]), b("2027-03-12", 40, "pending", "belum_bayar", "Umum", [["RRI", 40]]),
];
const s = hitungStatistik(data, "semua", "2026-12-27");
const kuota = Array.from({ length: 14 }, (_, i) => ({ tanggal: `2026-12-${String(27 + i).padStart(2, "0")}`.replace(/-(3[2-9]|[4-9]\d)$/, (_, d) => `-${String(Number(d) - 31).padStart(2, "0")}`).replace("2026-12-0", "2027-01-0"), terpakai: [0, 0, 200, 572, 300, 0, 0, 120, 1000, 0, 400, 0, 0, 900][i], maks: 1000, status: i === 5 ? "unavailable" : "tersedia" }));
export default function Uji() {
  return (
    <div className="wrap bg-awan py-8">
      <h1 className="text-2xl font-semibold">Ringkasan</h1>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Donut judul="Status pengajuan" data={s.status} pusat={String(s.total)} keterangan="pengajuan" />
        <Donut judul="Status pembayaran" data={s.bayar} pusat={String(s.deal)} keterangan="booking Deal" />
        <Donut judul="Jenjang pemesan" data={s.jenjang} pusat={String(s.aktif)} keterangan="Deal aktif" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[3fr_2fr]"><KolomBulanan data={s.perBulan} /><BarProgram data={s.programTop} /></div>
      <div className="mt-4"><StripKuota data={kuota} /></div>
      <div className="mt-8 grid gap-4 lg:grid-cols-3"><Donut judul="Status pengajuan (kosong)" data={hitungStatistik([], "semua", "2026-12-27").status} pusat="0" keterangan="pengajuan" /></div>
    </div>
  );
}
