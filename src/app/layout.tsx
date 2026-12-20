import type { Metadata, Viewport } from "next";
import { SwRegister } from '@/components/sw-register';
import type { ReactNode } from "react";
import Link from "next/link";
import "@fontsource/m-plus-rounded-1c/800.css";
import "@fontsource/zen-kaku-gothic-new/400.css";
import "@fontsource/zen-kaku-gothic-new/500.css";
import "@fontsource/zen-kaku-gothic-new/700.css";

import { NavBand } from "@/components/nav-band";
import { TabBar, TopLinks } from "@/components/top-links";
import { Mark, Wordmark } from "@/components/logo";
import "./globals.css";

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'Titip', statusBarStyle: 'default' },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icons/apple-touch-icon.png' },
  title: { default: "Titip, hitung bea cukai dan nota jastip dari Jepang", template: "%s · Titip" },
  description:
    "Titip menghitung harga yen jadi rupiah, bea masuk di atas US$500, pesanan pelanggan, dan margin jastip. Tanpa akun, data tinggal di browser.",
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: "device-width",
  initialScale: 1,
  themeColor: "#00756b",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <SwRegister />
        <a href="#content" className="skip-link">
          Langsung ke isi
        </a>

        <div className="strip-top">
          <div className="wrap strip-top__inner">
            <Link href="/" className="mark-link" aria-label="Titip, ke beranda">
              <Mark className="head__mark" />
              <Wordmark className="wordmark" />
            </Link>
            <TopLinks />
          </div>
        </div>

        <main id="content" tabIndex={-1}>
          {children}
        </main>

        <NavBand />
        <TabBar />

        <footer className="band band--ink">
          <div className="wrap foot">
            <Mark className="foot__mark" title="Titip" />
            <p>
              Nota di halaman ini contoh. Pesanan dan hitungan Anda tinggal di browser, tidak dikirim ke
              mana pun. Kurs pajak US$1 = Rp&nbsp;16.200 (PMK 34/2025). Kurs yen contoh ¥1 = Rp&nbsp;108,
              10 Des 2026.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
