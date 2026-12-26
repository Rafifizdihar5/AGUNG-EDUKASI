import GaleriGrid from "@/components/GaleriGrid";
import IsiArtikel from "@/components/IsiArtikel";

const foto = (n: number) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><rect width='800' height='600' fill='hsl(${n * 50},70%,60%)'/><text x='50%' y='50%' font-size='60' fill='white' text-anchor='middle'>Foto ${n}</text></svg>`)}`;
const item = [
  { id: "1", jenis: "foto" as const, judul: "Kunjungan ke RRI", keterangan: "Siswa mencoba siaran radio", fotoUrl: foto(1) },
  { id: "2", jenis: "video" as const, judul: "Recap Edutrain", videoTipe: "youtube", videoId: "dQw4w9WgXcQ" },
  { id: "3", jenis: "foto" as const, judul: "Robotic di MCC", fotoUrl: foto(3) },
];
const teks = `## Mengapa belajar di luar kelas?\n\nBelajar langsung membuat siswa **lebih aktif**. Lihat [panduan](https://contoh.com) kami.\n\n- Lebih menyenangkan\n- Lebih mudah diingat\n\n### Catatan\n\n<script>alert('xss')</script> teks aman\nbaris kedua [bahaya](javascript:alert(1))`;
export default function Uji() { return <div className="wrap py-10"><GaleriGrid item={item} /><div className="mt-10"><IsiArtikel teks={teks} /></div></div>; }
