export const SITE = {
  nama: "Agung Edukasi",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://agungedukasi.vercel.app",
  deskripsi:
    "Outing class dan edukasi luar kelas di Malang Raya untuk PAUD hingga mahasiswa, komunitas, dan perusahaan. Fasilitator ramah anak, safety first, bonus dokumentasi foto dan video.",
  wa: "6282231484263",
  waTampil: ["0822 3148 4263", "0821 3261 5158"],
  waKedua: "6282132615158",
  email: "agungedukasi07@gmail.com",
  ig: "Agungeducation",
  adminTambahan: { nama: "Rafif", wa: "6281252039429", tampil: "0812 5203 9429" },
  igUrl: "https://www.instagram.com/agungeducation/",
  alamat: "Ruko Singhasari Utama Kav. 8, Jl. Kertanegara No. 103, Candirenggo, Singosari, Kab. Malang",
  stat: { lembaga: "100+", event: "100+", program: "17" },
};

export function waLink(pesan: string) {
  return `https://wa.me/${SITE.wa}?text=${encodeURIComponent(pesan)}`;
}

export function waLinkKe(nomor: string, pesan: string) {
  return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
}

export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
