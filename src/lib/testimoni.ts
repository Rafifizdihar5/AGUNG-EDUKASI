export interface Tulisan { nama: string; lembaga: string; isi: string }
export interface VideoTesti {
  judul: string; lembaga: string; jenis: "testimoni" | "recap";
  tipe: "youtube" | "drive" | "mp4"; id: string;
}

// Tulisan: isi setelah testimoni terkumpul (Tahap 4 pindah ke dashboard admin).
export const TULISAN: Tulisan[] = [];

// id: kode video YouTube, ID file Google Drive, atau alamat file .mp4
export const VIDEO: VideoTesti[] = [
  { judul: "TK Kartika 480, kunjungan ke UPT Singosari", lembaga: "TK Kartika 480", jenis: "testimoni", tipe: "drive", id: "1Sx9p7pYBdcJfVaN-_HTfKUG9u6Lr9amb" },
  { judul: "Recap kegiatan", lembaga: "Dokumentasi Agung Edukasi", jenis: "recap", tipe: "drive", id: "17rl-_5PcKKvaJqpXOjm8WnJ-2f8BQ_pt" },
  { judul: "Recap kegiatan", lembaga: "Dokumentasi Agung Edukasi", jenis: "recap", tipe: "drive", id: "1tLh1oOcjsTn9knA4yMh07dbR_29cdrc7" },
  { judul: "Recap kegiatan", lembaga: "Dokumentasi Agung Edukasi", jenis: "recap", tipe: "drive", id: "1Q_CavNON8TV0dW3C3gAhaNcVlW6W_Ndm" },
];
