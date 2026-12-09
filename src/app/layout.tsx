import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { M_PLUS_Rounded_1c, Zen_Kaku_Gothic_New } from "next/font/google";

import { SiteNav } from "@/components/site-nav";
import { Wordmark } from "@/components/wordmark";
import "./globals.css";

const display = M_PLUS_Rounded_1c({
  subsets: ["latin"],
  weight: ["800"],
  variable: "--font-display-face",
  display: "swap",
});

const text = Zen_Kaku_Gothic_New({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-text-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Titip, hitung bea cukai dan nota jastip dari Jepang",
  description:
    "Titip menghitung harga yen jadi rupiah, bea masuk di atas $500, pesanan pelanggan, dan margin jastip. Tanpa akun, data tinggal di browser.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#00756b",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${display.variable} ${text.variable}`}>
      <body>
        <a href="#content" className="skip-link">
          Langsung ke isi
        </a>

        <header className="site-head">
          <div className="awning" aria-hidden="true" />
          <div className="container site-head__inner">
            <Link href="/" className="mark-link" aria-label="Titip, ke beranda">
              <Wordmark />
            </Link>
            <SiteNav />
          </div>
        </header>

        <main id="content" tabIndex={-1}>
          <div className="container">{children}</div>
        </main>

        <footer className="site-foot">
          <div className="container site-foot__inner">
            <Wordmark small />
            <p className="site-foot__line">
              Nota di halaman ini contoh. Pesanan dan hitungan Anda tinggal di browser, tidak dikirim
              ke mana pun. Kurs pajak 1 USD = Rp 16.200 (PMK 34/2025), kurs yen contoh ¥1 = Rp 108.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
