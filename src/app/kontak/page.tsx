import type { Metadata } from "next";
import { ADMIN, SITE, waLinkKe } from "@/lib/site";
import Icon from "@/components/Icon";

export const metadata: Metadata = { title: "Kontak", description: "Hubungi admin Agung Edukasi di Singosari, Kabupaten Malang lewat WhatsApp, email, Instagram, atau TikTok." };

export default function Kontak() {
  return (
    <div className="wrap py-12">
      <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Kontak</h1>
      <p className="mt-3 max-w-2xl text-laut/75">Layanan berfokus di Malang Raya. Untuk kegiatan di luar wilayah, konsultasikan dulu lewat WhatsApp. Pilih salah satu admin di bawah ini.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <ul className="space-y-3">
            {ADMIN.map((a) => (
              <li key={a.no}>
                <a href={waLinkKe(a.wa, `Halo Admin ${a.no} (${a.nama}), saya ingin bertanya tentang program Agung Edukasi.`)}
                  className="group flex min-h-[64px] items-center gap-4 rounded-2xl border-2 border-laut/10 bg-white p-4 transition duration-200 hover:border-langit hover:shadow-lg hover:shadow-langit/10 active:scale-[0.99]">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white"><Icon name="wa" /></span>
                  <span className="min-w-0 flex-1"><span className="block font-black">Admin {a.no}, {a.nama}</span><span className="block text-sm text-laut/65">{a.tampil}</span></span>
                  <span className="text-sm font-bold text-langit">Chat</span>
                </a>
              </li>
            ))}
          </ul>
          <dl className="space-y-4 rounded-3xl bg-awan p-6 text-sm">
            <div><dt className="font-bold">Email</dt><dd><a className="text-langit hover:underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></dd></div>
            <div><dt className="font-bold">Instagram dan TikTok</dt><dd><a className="text-langit hover:underline" href={SITE.igUrl}>@{SITE.ig}</a></dd></div>
            <div><dt className="font-bold">Alamat</dt><dd className="leading-relaxed text-laut/75">{SITE.alamat}</dd></div>
          </dl>
        </div>
        <iframe title="Peta lokasi Agung Edukasi" loading="lazy" className="h-80 w-full rounded-3xl border-0 lg:h-full"
          src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.alamat)}&output=embed`} />
      </div>
    </div>
  );
}
