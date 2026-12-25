import type { Metadata } from "next";
import { SITE, waLink, waLinkKe } from "@/lib/site";

export const metadata: Metadata = { title: "Kontak", description: "Hubungi Agung Edukasi di Singosari, Kabupaten Malang lewat WhatsApp, email, Instagram, atau TikTok." };

export default function Kontak() {
  return (
    <div className="wrap py-12">
      <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Kontak</h1>
      <p className="mt-3 max-w-2xl text-laut/75">Layanan berfokus di Malang Raya. Untuk kegiatan di luar wilayah, konsultasikan dulu lewat WhatsApp.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <a href={waLink("Halo Agung Edukasi, saya ingin konsultasi.")} className="btn-primary w-full sm:w-auto">Chat WhatsApp {SITE.waTampil[0]}</a>
          <dl className="space-y-4 rounded-3xl bg-awan p-6 text-sm">
            <div><dt className="font-bold">WhatsApp</dt><dd className="text-laut/75">{SITE.waTampil.join(" / ")}</dd></div>
            <div><dt className="font-bold">Admin: {SITE.adminTambahan.nama}</dt><dd><a className="text-langit hover:underline" href={waLinkKe(SITE.adminTambahan.wa, "Halo, saya ingin bertanya tentang program Agung Edukasi.")}>{SITE.adminTambahan.tampil}</a></dd></div>
            <div><dt className="font-bold">Email</dt><dd><a className="text-langit hover:underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></dd></div>
            <div><dt className="font-bold">Instagram dan TikTok</dt><dd className="text-laut/75">@{SITE.ig}</dd></div>
            <div><dt className="font-bold">Alamat</dt><dd className="leading-relaxed text-laut/75">{SITE.alamat}</dd></div>
          </dl>
        </div>
        <iframe title="Peta lokasi Agung Edukasi" loading="lazy" className="h-80 w-full rounded-3xl border-0 lg:h-full"
          src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.alamat)}&output=embed`} />
      </div>
    </div>
  );
}
