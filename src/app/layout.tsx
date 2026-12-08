import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono, Caveat } from "next/font/google";

import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono-face",
  display: "swap",
});

const hand = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-hand-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Jastip Mate, struk belanja Jepang jadi rupiah",
  description:
    "Hitung bea cukai, catat pesanan, dan atur margin jastip dari satu nota. Tanpa akun, data tinggal di browser.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf9f6",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${mono.variable} ${hand.variable}`}>
      <body>
        <a href="#content" className="skip-link">
          Langsung ke isi
        </a>

        <header className="site-head">
          <div className="container site-head__inner">
            <a href="/" className="mark-link" aria-label="Jastip Mate, ke beranda">
              <span className="mark-glyph" aria-hidden="true">
                ¥
              </span>
              <span className="wordmark">Jastip Mate</span>
            </a>
            <SiteNav />
          </div>
        </header>

        <main id="content" tabIndex={-1}>
          <div className="container">{children}</div>
        </main>

        <footer className="site-foot">
          <div className="container site-foot__inner">
            <p className="site-foot__name">Jastip Mate</p>
            <p className="site-foot__line">
              Struk di halaman ini contoh. Pesanan dan hitungan Anda tinggal di browser, tidak dikirim
              ke mana pun.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
