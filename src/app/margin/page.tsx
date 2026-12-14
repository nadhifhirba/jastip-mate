"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { parseAmount, rp, typeAmount } from "@/lib/fmt";
import { useStore } from "@/lib/store";
import { calculateTax } from "@/lib/tax";
import { Mark } from "@/components/logo";

export default function MarginPage() {
  const [cost, setCost] = useState("");
  const [profit, setProfit] = useState("");
  const [tax, setTax] = useState("");
  const [fee, setFee] = useState("2");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [taxOwn, setTaxOwn] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const { taxItems, npwp } = useStore();
  const notaCount = ready ? taxItems.length : 0;
  const notaTax = notaCount > 0 ? calculateTax(taxItems, npwp).taxIDR : 0;
  const carried = notaCount > 0 ? Math.round(notaTax / notaCount) : 0;
  const useCarried = notaCount > 0 && !taxOwn;
  const taxText = useCarried ? carried.toLocaleString("id-ID") : tax;

  const money = { integer: true, max: 999999999 } as const;
  const costP = parseAmount(cost, { ...money, label: "harga barang", positive: true });
  const profitP = parseAmount(profit, { ...money, label: "target keuntungan", optional: true });
  const taxP = parseAmount(taxText, { ...money, label: "pajak", optional: true });
  const feeP = parseAmount(fee, { label: "biaya platform", max: 100, optional: true });

  const c = costP.value;
  const p = profitP.value;
  const t = taxP.value;
  const f = feeP.value;
  const anyError = costP.error || profitP.error || taxP.error || feeP.error;

  const live = c > 0 && !anyError ? { c, t, p, f } : null;
  const [kept, setKept] = useState<{ c: number; t: number; p: number; f: number } | null>(null);
  useEffect(() => {
    if (live) setKept(live);
  }, [live?.c, live?.t, live?.p, live?.f]);
  const quote = live ?? (anyError ? kept : null);
  const stale = !live && Boolean(quote);

  const subtotal = quote ? quote.c + quote.t + quote.p : 0;
  const feeAmount = quote ? Math.round(subtotal * (quote.f / 100)) : 0;
  const exact = subtotal + feeAmount;
  const total = Math.ceil(exact / 1000) * 1000;
  const rounding = total - exact;
  const breakEven = quote ? Math.round((quote.c + quote.t) * (1 + quote.f / 100)) : 0;

  const fields = [
    { id: "cost", label: "Harga barang (rupiah)", hint: "Harga beli di toko, sudah jadi rupiah", value: cost, set: setCost, res: costP },
    { id: "profit", label: "Target keuntungan (rupiah)", hint: "Untung yang Anda ambil per barang", value: profit, set: setProfit, res: profitP },
    {
      id: "tax",
      label: "Pajak impor per barang",
      hint: "Kosongkan kalau di bawah US$500",
      value: taxText,
      set: (v: string) => {
        setTaxOwn(true);
        setTax(v);
      },
      res: taxP,
    },
  ];

  const raw: Record<string, string> = { cost, profit, tax: taxText, fee };
  const show = (id: string, error: string) => Boolean(error && (touched[id] || raw[id].trim() !== ""));
  const blur = (id: string) => () => setTouched((x) => ({ ...x, [id]: true }));
  const feeErr = show("fee", feeP.error);
  const shownError = fields.some((x) => show(x.id, x.res.error)) || feeErr;

  return (
    <>
      <section className="band band--paper page-hero">
        <div className="wrap page-head">
          <h1 className="page-title">Margin</h1>
          <p className="lede">Pilih untung yang Anda mau, lihat harga jualnya.</p>
        </div>
      </section>

      <section className="band band--paper">
        <div className="wrap split">
          <div className="form">
            {fields.map((field) => {
              const err = show(field.id, field.res.error);
              return (
                <div className="field" key={field.id}>
                  <label className="field__label" htmlFor={field.id}>
                    {field.label}
                  </label>
                  <div className="prefixed">
                    <span className="prefixed__sym" aria-hidden="true">
                      Rp
                    </span>
                    <input
                      id={field.id}
                      className="input"
                      inputMode="numeric"
                      value={field.value}
                      onChange={(e) => field.set(typeAmount(e.target.value, false, field.value))}
                      onBlur={blur(field.id)}
                      aria-invalid={err ? true : undefined}
                      aria-describedby={err ? `err-${field.id}` : undefined}
                      placeholder={field.hint}
                    />
                  </div>
                  {err && (
                    <p className="field-err" id={`err-${field.id}`}>
                      {field.res.error}
                    </p>
                  )}
                  {field.id === "tax" && <TaxSource count={notaCount} total={notaTax} perItem={carried} own={taxOwn} onReset={() => setTaxOwn(false)} />}
                </div>
              );
            })}

            <div className="field">
              <label className="field__label" htmlFor="fee">
                Biaya platform (persen)
              </label>
              <div className="prefixed prefixed--suffix">
                <input
                  id="fee"
                  className="input"
                  inputMode="decimal"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  onBlur={blur("fee")}
                  aria-invalid={feeErr ? true : undefined}
                  aria-describedby={feeErr ? "err-fee" : undefined}
                />
                <span className="prefixed__sym prefixed__sym--end" aria-hidden="true">
                  %
                </span>
              </div>
              {feeErr && (
                <p className="field-err" id="err-fee">
                  {feeP.error}
                </p>
              )}
            </div>

            <p className="hint">Biaya platform dihitung dari harga barang, pajak, dan untung, bukan dari harga jual.</p>
          </div>

          <section className="paper" aria-label="Penawaran harga">
            <div className="paper__head">
              <p className="paper__store">Penawaran</p>
              <p className="paper__meta">
                Harga jual ke pelanggan{quote ? ` · platform ${quote.f.toLocaleString("id-ID")}%` : ""}
              </p>
            </div>

            {quote ? (
              <>
                {stale && (
                  <p className="paper__stale" role="status">
                    Masih memakai angka terakhir yang benar. Betulkan kolom bertanda merah untuk menghitung ulang.
                  </p>
                )}
                <dl className="rows">
                  <div className="rows__row">
                    <dt>Harga barang</dt>
                    <dd>{rp(quote.c)}</dd>
                  </div>
                  {quote.t > 0 && (
                    <div className="rows__row">
                      <dt>Pajak impor</dt>
                      <dd>{rp(quote.t)}</dd>
                    </div>
                  )}
                  <div className="rows__row">
                    <dt>Untung</dt>
                    <dd>{rp(quote.p)}</dd>
                  </div>
                  {quote.f > 0 && (
                    <div className="rows__row">
                      <dt>Biaya platform {quote.f.toLocaleString("id-ID")}%</dt>
                      <dd>{rp(feeAmount)}</dd>
                    </div>
                  )}
                  {rounding > 0 && (
                    <div className="rows__row">
                      <dt>Pembulatan ke Rp 1.000</dt>
                      <dd>{rp(rounding)}</dd>
                    </div>
                  )}
                  <div className="rows__row rows__row--final">
                    <dt>Harga jual</dt>
                    <dd>{rp(total)}</dd>
                  </div>
                </dl>
                <p className="hint breakeven">
                  {quote.p > 0
                    ? `Titik impas ${rp(breakEven)}. Di bawah angka itu Anda rugi, jadi diskon paling banyak ${rp(total - breakEven)}.`
                    : `Harga ini titik impas: modal kembali, untung Rp 0. Isi target keuntungan untuk harga yang ada untungnya.`}
                </p>
              </>
            ) : (
              <div className="paper__empty">
                <Mark className="empty-mark" />
                <p className="paper__empty-title">{shownError ? "Ada angka yang perlu dibetulkan." : "Belum ada harga."}</p>
                <p>
                  {shownError
                    ? "Betulkan kolom yang bertanda merah, harga jual muncul di sini."
                    : "Isi harga barang dari formulir. Pajak dan biaya platform boleh dikosongkan dulu."}
                </p>
              </div>
            )}

            <div className="paper__tear" aria-hidden="true" />
            <p className="paper__foot">Dihitung di browser, tidak disimpan.</p>
          </section>
        </div>
      </section>
    </>
  );
}

function TaxSource({
  count,
  total,
  perItem,
  own,
  onReset,
}: {
  count: number;
  total: number;
  perItem: number;
  own: boolean;
  onReset: () => void;
}) {
  if (count === 0) {
    return (
      <p className="field__note">
        Nota <Link href="/calculator">Bea cukai</Link> masih kosong, jadi isi pajaknya sendiri.
      </p>
    );
  }
  if (own) {
    return (
      <p className="field__note">
        Angka Anda sendiri.{" "}
        <button type="button" className="text-btn" onClick={onReset}>
          Pakai dari nota Bea cukai ({rp(perItem)})
        </button>
      </p>
    );
  }
  return (
    <p className="field__note" role="status">
      {total === 0
        ? `Diambil dari nota Bea cukai: ${count} barang masih di bawah US$500, pajaknya Rp 0.`
        : `Diambil dari nota Bea cukai: ${rp(total)} dibagi ${count} barang.`}
    </p>
  );
}
