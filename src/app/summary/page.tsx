"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { orderIDR } from "@/lib/tax";

const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function SummaryPage() {
  const { orders } = useStore();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const grouped = orders.reduce((acc, o) => {
    (acc[o.customerName] ||= []).push(o);
    return acc;
  }, {} as Record<string, typeof orders>);

  const customers = Object.entries(grouped);

  const generateText = () => {
    let text = "RINGKASAN PESANAN JASTIP\n\n";
    for (const [name, items] of customers) {
      let total = 0;
      text += `${name}\n`;
      for (const item of items) {
        const itemTotal = orderIDR(item) + item.jastipFee;
        total += itemTotal;
        text += `  - ${item.itemName}${item.variant ? ` (${item.variant})` : ""} ×${item.quantity}, ${item.price.toLocaleString("id-ID")} ${item.currency} = ${rp(orderIDR(item))} + fee ${rp(item.jastipFee)}\n`;
      }
      text += `  Total: ${rp(total)}\n\n`;
    }
    return text;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generateText());
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Ringkasan perjalanan</h1>
        <p className="lede">
          {customers.length === 0
            ? "Rekap pesanan per pelanggan akan muncul di sini."
            : `${customers.length} pelanggan, siap dikirim satu per satu.`}
        </p>
        {customers.length > 0 && (
          <button type="button" className="btn" onClick={handleCopy}>
            {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            {copied ? "Tersalin" : "Salin untuk WhatsApp"}
          </button>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Ringkasan tersalin ke papan klip." : ""}
        {copyError ? "Browser menolak akses papan klip. Salin teksnya manual." : ""}
      </p>

      {copyError && (
        <p className="form__error">
          Browser menolak akses papan klip. Buka lewat localhost atau https, atau salin manual dari daftar di bawah.
        </p>
      )}

      {customers.length === 0 ? (
        <div className="strips__empty">
          <p className="paper__empty-title">Belum ada yang bisa direkap.</p>
          <p>Ringkasan diambil dari halaman Pesanan. Catat satu pesanan dulu, lalu kembali ke sini.</p>
          <Link href="/orders" className="btn">
            Buka pesanan
          </Link>
        </div>
      ) : (
        <div className="strips">
          {customers.map(([name, items]) => {
            const total = items.reduce((s, i) => s + orderIDR(i) + i.jastipFee, 0);
            return (
              <article key={name} className="strip">
                <header className="strip__head">
                  <h2 className="strip__name">{name}</h2>
                  <span className="micro">{items.length} barang</span>
                </header>
                <ul className="strip__lines">
                  {items.map((item) => (
                    <li className="strip__line strip__line--plain" key={item.id}>
                      <span className="strip__what">
                        {item.itemName}
                        {item.variant ? `, ${item.variant}` : ""} ×{item.quantity}
                      </span>
                      <span className="num">{rp(orderIDR(item) + item.jastipFee)}</span>
                    </li>
                  ))}
                </ul>
                <div className="paper__tear" aria-hidden="true" />
                <p className="rows__row rows__row--final">
                  <span>Total</span>
                  <span>{rp(total)}</span>
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
