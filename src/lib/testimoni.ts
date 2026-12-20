export interface Tulisan { nama: string; lembaga: string; isi: string }
export interface VideoTesti { judul: string; lembaga: string; tipe: "youtube" | "drive" | "mp4"; id: string }

// Isi di sini setelah testimoni terkumpul (Tahap 4 pindah ke dashboard admin).
// id: kode video YouTube, ID file Google Drive, atau alamat file .mp4
export const TULISAN: Tulisan[] = [];
export const VIDEO: VideoTesti[] = [];
