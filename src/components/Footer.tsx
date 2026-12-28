import Link from "next/link";
import { ADMIN, SITE, waLink } from "@/lib/site";
import { Logo } from "./Header";

export default function Footer() {
  return (
    <footer className="mt-24 bg-laut text-white">
      <div className="wrap grid gap-10 py-14 md:grid-cols-3">
        <div>
          <div className="[&_*]:!text-white"><Logo /></div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
            Fasilitator outing class dan edukasi luar kelas di Malang Raya.
          </p>
        </div>
        <div>
          <p className="font-semibold">Jelajahi</p>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li><Link href="/program" className="hover:text-white">Katalog program</Link></li>
            <li><Link href="/booking" className="hover:text-white">Ajukan booking</Link></li>
            <li><Link href="/tentang-kami" className="hover:text-white">Tentang kami</Link></li>
            <li><Link href="/galeri" className="hover:text-white">Galeri</Link></li>
            <li><Link href="/testimoni" className="hover:text-white">Testimoni</Link></li>
            <li><Link href="/artikel" className="hover:text-white">Artikel</Link></li>
            <li><Link href="/kontak" className="hover:text-white">Kontak</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold">Hubungi kami</p>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li><a href={waLink("Halo Agung Edukasi, saya ingin bertanya tentang program.")} className="hover:text-white">WhatsApp Admin 1: {ADMIN[0].tampil}</a></li>
            <li><a href={`mailto:${SITE.email}`} className="hover:text-white">{SITE.email}</a></li>
            <li><a href={SITE.igUrl} className="hover:text-white">Instagram dan TikTok @{SITE.ig}</a></li>
            <li className="leading-relaxed">{SITE.alamat}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Agung Edukasi. Seluruh hak dilindungi.
      </div>
    </footer>
  );
}
