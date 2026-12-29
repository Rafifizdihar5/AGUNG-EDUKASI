import type { Metadata } from "next";
import Testimoni from "@/components/Testimoni";
import { getTestimoni } from "@/lib/konten";

export const revalidate = 60;
export const metadata: Metadata = { title: "Testimoni", description: "Cerita dan testimoni sekolah, komunitas, dan mitra yang sudah mengikuti outing class Agung Edukasi, dalam bentuk tulisan dan video." };

export default async function Halaman() {
  const t = await getTestimoni();
  return <div className="py-6"><Testimoni TULISAN={t.tulisan} VIDEO={t.video} penuh /></div>;
}
