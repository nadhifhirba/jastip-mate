"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

const items = [
  { href: "/calculator", name: "Bea cukai", desc: "Batas US$500 per penumpang, lalu bea masuk, PPN, dan PPh dari selisihnya." },
  { href: "/orders", name: "Pesanan", desc: "Satu nota per pelanggan, status dari menunggu sampai diantar." },
  { href: "/margin", name: "Margin", desc: "Tentukan untung, dapatkan harga jual yang harus Anda kirim." },
  { href: "/summary", name: "Ringkasan", desc: "Rekap per pelanggan, salin ke WhatsApp sekali tekan." },
];

export function NavBand() {
  const pathname = usePathname();

  return (
    <nav className="band band--coral menu" id="menu" aria-label="Alat Titip">
      <div className="wrap">
        <h2 className="menu__title">Empat alat untuk jastiper</h2>
        <ol className="menu__list">
          {items.map((item, i) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="menu__row"
                aria-current={pathname === item.href ? "page" : undefined}
              >
                <span className="menu__no">0{i + 1}</span>
                <span className="menu__name">{item.name}</span>
                <span className="menu__desc">
                  {pathname === item.href ? "Sedang dibuka." : item.desc}
                </span>
                <ArrowRight size={20} aria-hidden="true" className="menu__arrow" />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
