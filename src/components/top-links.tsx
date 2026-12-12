"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", name: "Beranda" },
  { href: "/calculator", name: "Bea cukai" },
  { href: "/orders", name: "Pesanan" },
  { href: "/margin", name: "Margin" },
  { href: "/summary", name: "Ringkasan" },
];

export function TopLinks() {
  const pathname = usePathname();

  return (
    <>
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
      <a href="#menu" className="strip-top__menu">
        Menu
      </a>
    </>
  );
}
