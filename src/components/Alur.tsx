import Reveal from "./Reveal";
import Icon from "./Icon";

const LANGKAH = [
  { ikon: "pick", judul: "Pilih program", isi: "Jelajahi katalog dan tambahkan satu atau beberapa program ke rencana kunjungan." },
  { ikon: "form", judul: "Ajukan booking", isi: "Isi data lembaga, jumlah peserta, dan tanggal yang diinginkan." },
  { ikon: "chat", judul: "Konfirmasi lewat WhatsApp", isi: "Admin mengecek kuota dan menyetujui jadwal. Pengajuan belum final sebelum disetujui." },
  { ikon: "flag", judul: "Kegiatan berlangsung", isi: "Pembayaran DP atau pelunasan dikoordinasikan lewat WhatsApp. Kamu juga mendapat dokumentasi foto dan video." },
];

export default function Alur() {
  return (
    <section className="wrap py-16">
      <Reveal><h2 className="h2 max-w-2xl">Dari memilih sampai berangkat, hanya empat langkah</h2></Reveal>
      <ol className="relative mt-10 grid gap-6 md:grid-cols-4">
        <span aria-hidden className="absolute left-[12%] right-[12%] top-7 hidden border-t-2 border-dashed border-langit/30 md:block" />
        {LANGKAH.map((l, i) => (
          <li key={l.judul}>
            <Reveal delay={i * 120}>
              <div className="relative">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-langit text-white shadow-lg shadow-langit/30"><Icon name={l.ikon} /></span>
                <h3 className="mt-4 text-lg font-black">{l.judul}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-laut/70">{l.isi}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
