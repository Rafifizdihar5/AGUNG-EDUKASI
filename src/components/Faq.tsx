import Reveal from "./Reveal";
import Icon from "./Icon";

const buatFaq = (maks: string, min: number) => [
  ["Untuk jenjang apa saja program ini?", "Semua program terbuka untuk PAUD/KB/TK sampai mahasiswa, serta peserta umum, komunitas, dan perusahaan. Tidak ada pembatasan berdasarkan jenjang."],
  ["Apakah harga sudah termasuk transport dan makan?", "Harga per peserta belum termasuk transport, snack, dan makan siang, kecuali tertulis di catatan harga tiap program. Misalnya Kembang Joyo dan Teknologi Daur Ulang sudah termasuk makan siang, dan RRI sudah termasuk snack."],
  ["Berapa maksimal peserta per hari?", `Kapasitas kegiatan maksimal ${maks} peserta per hari${min > 1 ? `, dengan minimal ${min} peserta per pengajuan` : ""}. Jika kamu memilih beberapa program, jumlah peserta tiap program dijumlahkan. Satu tanggal bisa menampung lebih dari satu rombongan selama total pesertanya tidak melebihi batas itu. Batas pada tanggal tertentu bisa berbeda, dan itu terlihat di kalender saat memilih tanggal.`],
  ["Bagaimana alur pembayarannya?", "Pengajuan booking belum final. Setelah admin menyetujui jadwal lewat konfirmasi WhatsApp, pembayaran DP atau pelunasan dikoordinasikan lewat WhatsApp resmi kami."],
  ["Apakah melayani kegiatan di luar Malang?", "Layanan kami berfokus di Malang Raya. Untuk permintaan di luar wilayah, silakan konsultasi lewat WhatsApp."],
  ["Apa saja yang didapat peserta?", "Fasilitator ramah anak, perlengkapan P3K dengan lokasi yang aman, serta bonus dokumentasi foto dan video kegiatan."],
];

export default function Faq({ maks, min }: { maks: number; min: number }) {
  const FAQ = buatFaq(new Intl.NumberFormat("id-ID").format(maks), min);
  return (
    <section className="wrap max-w-3xl py-16">
      <Reveal><h2 className="h2">Pertanyaan yang sering diajukan</h2></Reveal>
      <div className="mt-8 space-y-3">
        {FAQ.map(([q, a], i) => (
          <Reveal key={q} delay={i * 60}>
            <details className="faq group rounded-2xl border border-laut/10 bg-white transition-shadow open:shadow-lg open:shadow-langit/10">
              <summary className="flex min-h-[56px] items-center justify-between gap-4 rounded-2xl px-5 py-4 font-bold hover:text-langit">
                {q}<Icon name="chevron" className="faq-chev h-5 w-5 shrink-0 text-langit transition-transform duration-300" />
              </summary>
              <p className="faq-body px-5 pb-5 leading-relaxed text-laut/75">{a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
