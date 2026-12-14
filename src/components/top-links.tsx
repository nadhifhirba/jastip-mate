"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, ClipboardList, House, Percent, ReceiptText } from "lucide-react";

const links = [
  { href: "/", name: "Beranda", icon: House },
  { href: "/calculator", name: "Bea cukai", icon: Calculator },
  { href: "/orders", name: "Pesanan", icon: ClipboardList },
  { href: "/margin", name: "Margin", icon: Percent },
  { href: "/summary", name: "Ringkasan", icon: ReceiptText },
];

export function TopLinks() {
  const pathname = usePathname();

  return (
    <nav className="top-links" aria-label="Halaman">
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="tabbar" aria-label="Halaman">
      <ul>
        {links.map(({ href, name, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined}>
              <Icon size={22} aria-hidden="true" />
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
