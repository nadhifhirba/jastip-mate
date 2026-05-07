import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Zen_Kaku_Gothic_New, Noto_Sans } from "next/font/google";
import Link from "next/link";
import { Calculator, FileText, Package, Receipt, Box } from "lucide-react";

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
  title: "JASTIP MATE — Personal Shopper OS",
  description: "Bea cukai, pesanan, margin. Satu dashboard untuk jastiper Indonesia.",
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
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-[#262626] bg-[#0D0D0D]/95 backdrop-blur-xl">
          <div className="flex items-center justify-between px-6 py-3">
            <Link href="/" className="flex items-center gap-3 no-underline">
              <Box className="h-5 w-5 text-[#E60012]" />
              <span className="flex items-baseline gap-1">
                <span
                  className="text-lg font-black tracking-tighter text-white"
                  style={{ fontFamily: "var(--font-zen-kaku)" }}
                >
                  JASTIP
                </span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#E60012]">
                  MATE
                </span>
              </span>
            </Link>

            <nav className="hidden items-center gap-1 sm:flex">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-black uppercase tracking-[0.08em] text-[#808080] transition-colors hover:text-white"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile nav — icon only */}
            <nav className="flex items-center gap-1 sm:hidden">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex h-8 w-8 items-center justify-center border border-[#262626] text-[#808080] hover:border-[#E60012] hover:text-white transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>

        {children}

        {/* Footer */}
        <footer className="mt-24 border-t border-[#262626] px-6 py-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#404040]">
              JASTIP MATE · 2026
            </span>
            <span className="text-[10px] text-[#404040]">
              PMK 34/2025 compliant · Offline-first · Gratis
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
