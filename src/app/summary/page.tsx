"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Check, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { dutyShares, foreign, orderIDR } from "@/lib/tax";
import { rp } from "@/lib/fmt";
import { KoperMeter } from "@/components/koper-meter";
import { Mark } from "@/components/logo";

export default function SummaryPage() {
  const { orders, npwp } = useStore();
  const duty = dutyShares(orders, npwp);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const grouped = orders.reduce((acc, o) => {
    (acc[o.customerName] ||= []).push(o);
    return acc;
  }, {} as Record<string, typeof orders>);

  const customers = Object.entries(grouped);

  const generateText = () => {
    const today = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date());
    let text = `RINGKASAN PESANAN JASTIP, ${today}\n\n`;
    for (const [name, items] of customers) {
      let total = 0;
      let fees = 0;
      text += `${name}\n`;
      for (const item of items) {
        total += orderIDR(item);
        fees += item.jastipFee;
        text += `  - ${item.itemName}${item.variant ? ` (${item.variant})` : ""} ×${item.quantity}, ${foreign(item.price, item.currency)} = ${rp(orderIDR(item))}\n`;
      }
      if (fees > 0) {
        total += fees;
        text += `  Fee jastip: ${rp(fees)}\n`;
      }
      const share = duty.shares.get(name) ?? 0;
      if (share > 0) {
        total += share;
        text += `  Bagian bea cukai: ${rp(share)}\n`;
      }
      const rounded = Math.ceil(total / 1000) * 1000;
      if (rounded > total) text += `  Pembulatan ke Rp 1.000: ${rp(rounded - total)}\n`;
      text += `  Total: ${rp(rounded)}\n\n`;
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
    <>
      <section className="band band--paper page-hero">
        <div className="wrap page-head">
          <h1 className="page-title">Ringkasan</h1>
          <p className="lede">
            {customers.length === 0
              ? "Rekap pesanan per pelanggan akan muncul di sini."
              : orders.every((o) => o.sample)
                ? "Contoh rekap dari nota Rani. Seperti inilah teks yang tersalin ke WhatsApp."
                : `${customers.length} pelanggan, siap dikirim satu per satu.`}
          </p>
          {customers.length > 0 && (
            <button type="button" className="btn" onClick={handleCopy}>
              {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
              {copied ? "Tersalin" : "Salin untuk WhatsApp"}
            </button>
          )}
        </div>
      </section>

      <section className="band band--paper">
        <div className="wrap">
          <p className="sr-only" role="status" aria-live="polite">
            {copied ? "Ringkasan tersalin ke papan klip." : ""}
            {copyError ? "Browser menolak akses papan klip. Salin teksnya manual." : ""}
          </p>

          {copyError && (
            <p className="field-err">
              Browser menolak akses papan klip. Buka lewat localhost atau https, atau salin manual dari daftar di bawah.
            </p>
          )}

          {customers.length === 0 ? (
            <div className="strips__empty">
              <Mark className="empty-mark" />
              <p className="paper__empty-title">Belum ada yang bisa direkap.</p>
              <p>Rekap per pelanggan muncul begitu ada pesanan pertama.</p>
              <Link href="/orders?baru=1" className="btn">
                <Plus size={18} aria-hidden="true" />
                Catat pesanan pertama
              </Link>
            </div>
          ) : (
            <div className="board">
            <div className="strips">
              {customers.map(([name, items]) => {
                const share = duty.shares.get(name) ?? 0;
                const fees = items.reduce((s, i) => s + i.jastipFee, 0);
                const exact = items.reduce((s, i) => s + orderIDR(i), share + fees);
                const total = Math.ceil(exact / 1000) * 1000;
                return (
                  <article key={name} className="strip">
                    <header className="strip__head">
                      <h2 className="strip__name">{name}</h2>
                      {items.some((o) => o.sample) ? <span className="sample-tag">Contoh</span> : null}
                      <span className="micro">{items.length} barang</span>
                    </header>
                    <ul className="strip__lines">
                      {items.map((item) => (
                        <li className="strip__line strip__line--plain" key={item.id}>
                          <span className="strip__what">
                            {item.itemName}
                            {item.variant ? `, ${item.variant}` : ""} ×{item.quantity}
                          </span>
                          <span className="num">{rp(orderIDR(item))}</span>
                        </li>
                      ))}
                      {fees > 0 && (
                        <li className="strip__line strip__line--plain">
                          <span className="strip__what">Fee jastip</span>
                          <span className="num">{rp(fees)}</span>
                        </li>
                      )}
                      {share > 0 && (
                        <li className="strip__line strip__line--plain">
                          <span className="strip__what">Bagian bea cukai</span>
                          <span className="num">{rp(share)}</span>
                        </li>
                      )}
                      {total > exact && (
                        <li className="strip__line strip__line--plain">
                          <span className="strip__what">Pembulatan ke Rp 1.000</span>
                          <span className="num">{rp(total - exact)}</span>
                        </li>
                      )}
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
            <aside className="board__side">
              <KoperMeter duty={duty} />
            </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
