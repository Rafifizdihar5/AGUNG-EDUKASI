export const SITE = {
  nama: "Agung Edukasi",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://agungedukasi.vercel.app",
  deskripsi:
    "Outing class dan edukasi luar kelas di Malang Raya untuk PAUD hingga mahasiswa, komunitas, dan perusahaan. Fasilitator ramah anak, safety first, bonus dokumentasi foto dan video.",
  wa: "6282231484263",
  email: "agungedukasi07@gmail.com",
  ig: "Agungeducation",
  rekapSheetUrl: process.env.NEXT_PUBLIC_REKAP_SHEET_URL ?? "https://docs.google.com/spreadsheets/d/19HxpnJCqOiqGdXS0dfM2HeXvPxvSnIiJzfdrnjc_Fdk/edit?usp=sharing",
  igUrl: "https://www.instagram.com/agungeducation/",
  alamat: "Ruko Singhasari Utama Kav. 8, Jl. Kertanegara No. 103, Candirenggo, Singosari, Kab. Malang",
  stat: { lembaga: "100+", event: "100+", program: "17" },
};

export interface Admin { no: number; nama: string; wa: string; tampil: string }
/** Admin 1 selalu menjadi tujuan bawaan bila pemesan tidak memilih. */
export const ADMIN: Admin[] = [
  { no: 1, nama: "Huda", wa: "6282231484263", tampil: "0822 3148 4263" },
  { no: 2, nama: "Lina", wa: "6282132615158", tampil: "0821 3261 5158" },
  { no: 3, nama: "Rafif", wa: "6281252039429", tampil: "0812 5203 9429" },
];

export function waLink(pesan: string) {
  return `https://wa.me/${SITE.wa}?text=${encodeURIComponent(pesan)}`;
}

export function waLinkKe(nomor: string, pesan: string) {
  return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
}

export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
