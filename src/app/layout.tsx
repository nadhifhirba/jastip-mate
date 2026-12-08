import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Zen_Kaku_Gothic_New, Noto_Sans } from "next/font/google";
import Link from "next/link";
import { Calculator, FileText, Package, Receipt } from "lucide-react";

import "./globals.css";

const zenKaku = Zen_Kaku_Gothic_New({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-zen-kaku",
  display: "swap",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JASTIP MATE — Kalkulator & Manajer Pesanan",
  description: "Hitung bea cukai, kelola pesanan, dan atur margin jastip tanpa akun.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D0D0D",
};

const navItems = [
  { href: "/calculator", label: "Kalkulator", icon: Calculator },
  { href: "/orders", label: "Pesanan", icon: Package },
  { href: "/margin", label: "Margin", icon: Receipt },
  { href: "/summary", label: "Ringkasan", icon: FileText },
];

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body className={`${zenKaku.variable} ${notoSans.variable} bg-[#0D0D0D] text-[#F5F5F5] antialiased`}>
        <a href="#content" className="skip-link">
          Langsung ke konten utama
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14" />
            <path d="m5 12 7 7 7-7" />
          </svg>
        </a>

        <header className="sticky top-0 z-50 border-b border-[#262626] bg-[#0D0D0D]">
          <div className="flex items-center justify-between px-6 py-3">
            <Link href="/" className="flex items-center gap-3 no-underline" aria-label="Jastip Mate, ke beranda">
              <svg className="h-5 w-5 text-[#FF6B6B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3.3 7 12 3l8.7 4v10L12 21 3.3 17Z" />
                <path d="M3.3 7 12 11l8.7-4" />
                <path d="M12 11v10" />
              </svg>
              <span className="flex items-baseline gap-1">
                <h1 className="app-title text-white" style={{ fontFamily: "var(--font-zen-kaku)" }}>JASTIP</h1>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#FF6B6B]">MATE</span>
              </span>
            </Link>

            <nav aria-label="Navigasi utama" className="hidden items-center gap-1 sm:flex">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-black uppercase tracking-[0.08em] text-[#9A9A93] transition-colors hover:text-white"
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <nav aria-label="Navigasi utama (ikon)" className="flex items-center gap-1 sm:hidden">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-label={item.label}
                    className="flex h-8 w-8 items-center justify-center border border-[#262626] text-[#9A9A93] hover:border-[#E60012] hover:text-white transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>

        <main id="content" tabIndex={-1}>{children}</main>

        <footer className="mt-24 border-t border-[#262626] px-6 py-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8A8A85]">
              JASTIP MATE · 2026
            </span>
            <span className="text-[10px] text-[#8A8A85]">
              Mengikuti aturan PMK 34/2025 · Data di browser · Gratis
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
