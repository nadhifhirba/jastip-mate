"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/calculator", label: "Kalkulator" },
  { href: "/orders", label: "Pesanan" },
  { href: "/margin", label: "Margin" },
  { href: "/summary", label: "Ringkasan" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="nav" aria-label="Navigasi utama">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="nav__link"
          aria-current={pathname === item.href ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
