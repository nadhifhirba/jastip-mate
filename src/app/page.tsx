"use client";

import { Calculator, Package, DollarSign, FileText, ArrowRight, ShieldCheck, ArrowUpRight } from "lucide-react";
import Link from "next/link";

const tools = [
  {
    href: "/calculator",
    icon: Calculator,
    color: "#E60012",
    number: "01",
    title: "Kalkulator Bea Cukai",
    desc: "Hitung pajak impor real-time. Pantau batas $500 dan bea masuk otomatis sesuai PMK 34/2025.",
    stat: "PMK 34/2025",
  },
  {
    href: "/orders",
    icon: Package,
    color: "#00857C",
    number: "02",
    title: "Manajer Pesanan",
    desc: "Lacak semua pesanan dalam satu tempat. Offline-first — data tetap aman di browser Anda.",
    stat: "Offline-first",
  },
  {
    href: "/margin",
    icon: DollarSign,
    color: "#F5A623",
    number: "03",
    title: "Kalkulator Margin",
    desc: "Tentukan harga jual dari target keuntungan. Kalkulasi mundur yang presisi dan transparan.",
    stat: "Real-time",
  },
  {
    href: "/summary",
    icon: FileText,
    color: "#3B6FE6",
    number: "04",
    title: "Ringkasan Perjalanan",
    desc: "Generate ringkasan pesanan per pelanggan. Format rapi — satu tap langsung kirim WhatsApp.",
    stat: "One tap share",
  },
];

export default function Home() {
  return (
    <div className="space-y-16">
      {/* ═══ HERO ═══ */}
      <section className="hero-section p-8 sm:p-14">
        <div className="relative z-10 max-w-3xl space-y-6">
          {/* Badge row */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="price-tag">GRATIS</span>
            <span className="price-tag" style={{ borderColor: "var(--jp-teal)", color: "var(--jp-teal)" }}>
              OFFLINE-FIRST
            </span>
          </div>

          {/* Massive headline */}
          <h1
            className="text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            style={{ fontFamily: "var(--font-zen-kaku)" }}
          >
            Tools lengkap{" "}
            <span className="text-[#E60012]">personal shopper</span>
            <br />
            dalam satu dashboard
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[#808080] sm:text-base">
            Hitung bea cukai, kelola pesanan, atur margin. Tanpa daftar, tanpa server. 
            Dibuat untuk komunitas jastip Indonesia.
          </p>

          {/* CTA row */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/calculator" className="btn-jp">
              <Calculator className="h-4 w-4" />
              Mulai Hitung
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/orders" className="btn-jp btn-jp-outline">
              <Package className="h-4 w-4" />
              Kelola Pesanan
            </Link>
          </div>

          {/* Trust signals */}
          <div className="flex flex-wrap gap-6 pt-4 text-[10px] font-bold uppercase tracking-[0.1em] text-[#404040]">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00857C]" />
              Data Tersimpan Lokal
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00857C]" />
              PMK 34/2025
            </span>
          </div>
        </div>

        {/* Right side — barcode art */}
        <div className="absolute bottom-8 right-8 hidden lg:block">
          <div className="barcode-line">
            {[4,2,6,1,8,3,5,2,7,4,1,9,3,6,2,5,1,8,4,2,3,7].map((h, i) => (
              <div key={i} className="bar" style={{ height: `${h * 8}px` }} />
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-[10px] font-black tracking-[0.3em] text-[#404040]">JASTIP</span>
            <span className="text-[9px] text-[#333]">4 901234 567890</span>
          </div>
        </div>
      </section>

      {/* ═══ TOOL GRID ═══ */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 px-1">
          <h2
            className="text-sm font-black uppercase tracking-[0.15em] text-[#808080]"
            style={{ fontFamily: "var(--font-zen-kaku)" }}
          >
            Pilih Tools
          </h2>
          <span className="stat-badge">{tools.length}</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="shelf-card group flex flex-col gap-5 p-6"
              >
                {/* Top row: number + icon + stat */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <span
                      className="text-xl font-black tracking-tighter text-[#262626]"
                      style={{ fontFamily: "var(--font-zen-kaku)" }}
                    >
                      {tool.number}
                    </span>
                    <div className="tool-icon" style={{ borderColor: `${tool.color}30` }}>
                      <Icon className="h-5 w-5" style={{ color: tool.color }} />
                    </div>
                  </div>
                  <span className="stat-badge">{tool.stat}</span>
                </div>

                {/* Title + desc */}
                <div className="space-y-2">
                  <h3
                    className="text-base font-black leading-tight tracking-tight sm:text-lg"
                    style={{ fontFamily: "var(--font-zen-kaku)" }}
                  >
                    {tool.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#808080] line-clamp-2">
                    {tool.desc}
                  </p>
                </div>

                {/* Bottom action */}
                <div className="mt-auto flex items-center gap-2 text-xs font-black uppercase tracking-[0.1em] text-[#404040] transition-colors group-hover:text-[#E60012]">
                  <span>Buka</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ═══ BARCODE DIVIDER ═══ */}
      <div className="flex flex-col items-center gap-3 py-4">
        <div className="barcode-line justify-center" style={{ height: 48 }}>
          {[2,5,3,7,1,4,6,2,8,3,5,1,9,4,2,6,3,7,1,8,4,2,5,3,6].map((h, i) => (
            <div key={i} className="bar" style={{ height: `${h * 5}px`, background: "#1A1A1A" }} />
          ))}
        </div>
        <span className="text-[9px] font-black tracking-[0.4em] text-[#1A1A1A]">JASTIPMATE</span>
      </div>

      {/* ═══ BOTTOM: FEATURE CARDS ═══ */}
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "TANPA DAFTAR", desc: "Langsung pakai. Tidak perlu akun atau login.", icon: "01" },
          { label: "OFFLINE-FIRST", desc: "Data Anda tetap di browser. Privasi terjaga.", icon: "02" },
          { label: "SELALU GRATIS", desc: "Dibuat untuk komunitas jastip Indonesia.", icon: "03" },
        ].map((item) => (
          <div key={item.label} className="shelf-card flex flex-col gap-3 p-6">
            <span
              className="text-2xl font-black tracking-tighter text-[#1A1A1A]"
              style={{ fontFamily: "var(--font-zen-kaku)" }}
            >
              {item.icon}
            </span>
            <h4
              className="text-xs font-black uppercase tracking-[0.15em] text-[#808080]"
              style={{ fontFamily: "var(--font-zen-kaku)" }}
            >
              {item.label}
            </h4>
            <p className="text-sm text-[#666]">{item.desc}</p>
          </div>
        ))}
      </section>

      <div className="h-8" />
    </div>
  );
}
