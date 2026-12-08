"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Check } from "lucide-react";
import { useStore } from "@/lib/store";

export default function SummaryPage() {
  const { orders } = useStore();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const grouped = orders.reduce((acc, o) => {
    if (!acc[o.customerName]) acc[o.customerName] = [];
    acc[o.customerName].push(o);
    return acc;
  }, {} as Record<string, typeof orders>);

  const customers = Object.entries(grouped);

  const generateText = () => {
    let text = "RINGKASAN PESANAN JASTIP\n\n";
    for (const [name, items] of customers) {
      let total = 0;
      text += `${name}\n`;
      for (const item of items) {
        const itemTotal = item.price * item.quantity + item.jastipFee;
        total += itemTotal;
        text += `  - ${item.itemName}${item.variant ? ` (${item.variant})` : ""} ×${item.quantity}, ${item.price.toLocaleString()} ${item.currency} + fee Rp ${item.jastipFee.toLocaleString("id-ID")}\n`;
      }
      text += `  Total: Rp ${total.toLocaleString("id-ID")}\n\n`;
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
        <div className="page-head__row">
          <h1 className="page-title">Ringkasan perjalanan</h1>
          {customers.length > 0 && (
            <button type="button" className="btn" onClick={handleCopy}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "Tersalin" : "Salin untuk WhatsApp"}
            </button>
          )}
        </div>
        <p className="lede">
          {customers.length === 0
            ? "Rekap pesanan per pelanggan akan muncul di sini."
            : `${customers.length} pelanggan, siap dikirim satu per satu.`}
        </p>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Ringkasan tersalin ke papan klip." : ""}
        {copyError ? "Browser menolak akses papan klip. Salin teksnya manual." : ""}
      </p>

      {copyError && (
        <p className="form__error" style={{ maxWidth: "42rem", marginBottom: "var(--space-md)" }}>
          Browser menolak akses papan klip. Buka lewat localhost atau https, atau salin manual dari
          daftar di bawah.
        </p>
      )}

      {customers.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Belum ada yang bisa direkap.</p>
          <p className="empty__line">
            Ringkasan diambil dari halaman Pesanan. Catat satu pesanan dulu, lalu kembali ke sini.
          </p>
          <Link href="/orders" className="btn btn--ghost">
            Buka pesanan
          </Link>
        </div>
      ) : (
        <div className="summary" style={{ maxWidth: "42rem" }}>
          {customers.map(([name, items]) => {
            const total = items.reduce((s, i) => s + i.price * i.quantity + i.jastipFee, 0);
            return (
              <section key={name} className="summary__block">
                <div className="summary__head">
                  <h2 className="summary__name">{name}</h2>
                  <span className="label num">
                    {items.length} barang
                  </span>
                </div>

                {items.map((item) => (
                  <p className="summary__line" key={item.id}>
                    <span>
                      {item.itemName}
                      {item.variant ? `, ${item.variant}` : ""} ×{item.quantity}
                    </span>
                    <span className="num">
                      Rp {(item.price * item.quantity + item.jastipFee).toLocaleString("id-ID")}
                    </span>
                  </p>
                ))}

                <p className="summary__total">
                  <span>Total</span>
                  <span className="num mark">
                    Rp {total.toLocaleString("id-ID")}
                  </span>
                </p>
              </section>
            );
          })}

          <p className="hand">cek ongkir sebelum kirim</p>
        </div>
      )}
    </div>
  );
}
