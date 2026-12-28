import Reveal from "./Reveal";

const LANGKAH = [
  { ikon: "pick", judul: "Pilih program", isi: "Jelajahi katalog dan tambahkan satu atau beberapa program ke rencana kunjungan." },
  { ikon: "form", judul: "Ajukan booking", isi: "Isi data lembaga, jumlah peserta, dan tanggal yang diinginkan." },
  { ikon: "chat", judul: "Konfirmasi lewat WhatsApp", isi: "Admin mengecek kuota dan menyetujui jadwal. Pengajuan belum final sebelum disetujui." },
  { ikon: "flag", judul: "Kegiatan berlangsung", isi: "Pembayaran DP atau pelunasan dikoordinasikan lewat WhatsApp. Kamu juga mendapat dokumentasi foto dan video." },
];

export default function Alur() {
  return (
    <section className="border-y border-laut/10 bg-awan py-16 md:py-20">
      <div className="wrap">
        <h2 className="h2 max-w-2xl">Dari memilih sampai berangkat, empat langkah</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
          {LANGKAH.map((l, i) => (
            <li key={l.judul} className="border-t border-laut/20 pt-5">
              <p className="font-display text-sm font-semibold text-langit-dark">Langkah {i + 1}</p>
              <h3 className="mt-2 font-display text-lg font-semibold">{l.judul}</h3>
              <p className="mt-2 text-sm leading-relaxed text-sub">{l.isi}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
