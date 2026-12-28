export type Kategori =
  | "Peternakan, Pertanian & Pangan"
  | "Transportasi Kereta Api"
  | "Teknologi Digital – MCC"
  | "Kunjungan Kantor & Sejarah";

export interface Program {
  slug: string; nama: string; kategori: Kategori; harga: number; durasi: string;
  lokasi: string; jenis: string; ringkas: string; aktivitas: string[]; catatan: string[];
  id?: string; fotoUrl?: string; published?: boolean; urutan?: number;
}

export const KATEGORI_META: Record<Kategori, { grad: string; pendek: string; titik: string }> = {
  "Peternakan, Pertanian & Pangan": { grad: "linear-gradient(135deg,#7CC4FF,#1E6BFF)", pendek: "Peternakan", titik: "#3D9A6D" },
  "Transportasi Kereta Api": { grad: "linear-gradient(135deg,#1E6BFF,#0B2A55)", pendek: "Kereta Api", titik: "#1A5FE8" },
  "Teknologi Digital – MCC": { grad: "linear-gradient(135deg,#22B8E8,#1555D1)", pendek: "Teknologi", titik: "#1A9DBF" },
  "Kunjungan Kantor & Sejarah": { grad: "linear-gradient(135deg,#8FB3FF,#2547B8)", pendek: "Sejarah", titik: "#B9842E" },
};
export const KATEGORI_LIST = Object.keys(KATEGORI_META) as Kategori[];

/** Slug program yang fotonya sudah ada di public/program/<slug>.jpg. Tambahkan slug di sini setelah foto diunggah. */
export const FOTO_ADA = new Set<string>([]);

const STD = "Harga per peserta, belum termasuk transport, snack, dan makan siang.";
const AKT: Record<Kategori, string[]> = {
  "Peternakan, Pertanian & Pangan": ["Pengenalan lokasi dan materi singkat", "Pengamatan langsung bersama fasilitator", "Praktik dan aktivitas interaktif", "Sesi tanya jawab"],
  "Transportasi Kereta Api": ["Perjalanan naik kereta api", "Pengenalan moda transportasi kereta", "Kunjungan ke lokasi tujuan", "Sesi tanya jawab"],
  "Teknologi Digital – MCC": ["Pengenalan materi teknologi", "Praktik langsung bersama fasilitator", "Proyek mini berkelompok", "Sesi tanya jawab"],
  "Kunjungan Kantor & Sejarah": ["Pengenalan instansi atau lokasi", "Tur dan pengamatan langsung", "Penjelasan dari pemandu", "Sesi tanya jawab"],
};

function p(slug: string, nama: string, kategori: Kategori, harga: number, lokasi: string, jenis: string, ringkas: string, extra: string[] = []): Program {
  const durasi = kategori === "Peternakan, Pertanian & Pangan" || kategori === "Kunjungan Kantor & Sejarah" ? "3–4 jam" : "4–5 jam";
  return { slug, nama, kategori, harga, durasi, lokasi, jenis, ringkas, aktivitas: AKT[kategori], catatan: [STD, ...extra] };
}

const T = "Peternakan, Pertanian & Pangan" as const;
const K = "Transportasi Kereta Api" as const;
const D = "Teknologi Digital – MCC" as const;
const S = "Kunjungan Kantor & Sejarah" as const;

export const PROGRAMS: Program[] = [
  p("kedok-ombo", "Kedok Ombo", T, 45000, "Malang Raya", "Edukasi Lapangan", "Belajar langsung tentang dunia peternakan di lokasi Kedok Ombo."),
  p("bbib", "BBIB", T, 45000, "Kabupaten Malang", "Edukasi Lapangan", "Mengenal peternakan dan teknologi pembibitan di BBIB."),
  p("upt", "UPT", T, 45000, "Malang Raya", "Edukasi Lapangan", "Kunjungan edukasi ke UPT untuk mengenal pertanian dan peternakan."),
  p("polbangtan", "Polbangtan", T, 45000, "Malang Raya", "Edukasi Lapangan", "Menjelajah kampus pertanian dan belajar dari lingkungan Polbangtan."),
  p("kembang-joyo", "Kembang Joyo", T, 45000, "Malang Raya", "Edukasi Lapangan", "Belajar tentang lebah dan madu, termasuk madu dan makan siang.", ["Sudah termasuk madu dan makan siang 1x."]),
  p("pengolahan-ikan", "Pengolahan Ikan", T, 35000, "Malang Raya", "Edukasi Lapangan", "Mengenal proses pengolahan ikan menjadi produk pangan."),
  p("edutrain-museum-brawijaya", "Edutrain – Museum Brawijaya", K, 35000, "Kota Malang", "Perjalanan Kereta", "Naik kereta api lalu berkunjung ke Museum Brawijaya."),
  p("edutrain-ketindan", "Edutrain – Ketindan", K, 35000, "Kabupaten Malang", "Perjalanan Kereta", "Naik kereta api menuju Ketindan dan belajar di sana."),
  p("edutrain-mcc", "Edutrain – MCC", K, 45000, "Kota Malang", "Perjalanan Kereta", "Naik kereta api lalu belajar di Malang Creative Center."),
  p("teknologi-daur-ulang", "Teknologi Daur Ulang", D, 50000, "Kota Malang", "Workshop Teknologi", "Belajar mengolah sampah dengan teknologi daur ulang di MCC.", ["Sudah termasuk makan siang."]),
  p("teknologi-robotic", "Teknologi Robotic", D, 75000, "Kota Malang", "Workshop Teknologi", "Mengenal dan mencoba robotik langsung di MCC."),
  p("teknologi-coding-ai", "Teknologi Coding/AI", D, 50000, "Kota Malang", "Workshop Teknologi", "Pengenalan coding dan kecerdasan buatan di MCC.", ["Peserta membawa HP sendiri."]),
  p("explore-singhasari", "Explore Singhasari", S, 25000, "Kabupaten Malang", "Wisata Sejarah", "Menelusuri jejak sejarah Singhasari bersama pemandu."),
  p("rri", "RRI", S, 35000, "Kota Malang", "Kunjungan Instansi", "Mengenal dunia penyiaran radio langsung di studio RRI.", ["Sudah termasuk snack."]),
  p("lanud-abd-saleh", "Lanud Abd Saleh", S, 20000, "Kabupaten Malang", "Kunjungan Instansi", "Kunjungan edukasi ke Lanud Abd Saleh."),
  p("kantor-pos", "Kantor Pos", S, 35000, "Kota Malang", "Kunjungan Instansi", "Mengenal layanan dan sejarah pos di kantor pos."),
  p("damkar-museum-feeding-rusa", "Damkar + Museum & Feeding Rusa", S, 35000, "Malang Raya", "Kunjungan Instansi", "Mengenal tugas pemadam kebakaran, mengunjungi museum, dan memberi makan rusa."),
];

export const fotoProgram = (x: Program): string | null => x.fotoUrl ?? (FOTO_ADA.has(x.slug) ? `/program/${x.slug}.jpg` : null);

export const getProgram = (slug: string) => PROGRAMS.find((x) => x.slug === slug);
