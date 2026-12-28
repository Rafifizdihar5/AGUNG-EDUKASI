import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AppProvider from "@/components/AppProvider";
import { getPrograms } from "@/lib/data";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Agung Edukasi | Outing Class & Edukasi Luar Kelas Malang", template: "%s | Agung Edukasi" },
  description: SITE.deskripsi,
  openGraph: { siteName: SITE.nama, locale: "id_ID", type: "website" },
};

export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const programs = await getPrograms();
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Nunito:wght@700;800;900&display=swap" />
      </head>
      <body>
        <AppProvider programs={programs}>
        <a href="#isi" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:bg-white focus:p-3">Lewati ke konten</a>
        <Header />
        <main id="isi">{children}</main>
        <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
