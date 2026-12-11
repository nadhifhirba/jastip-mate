"use client";

import { useState } from "react";
import { parseAmount, rp } from "@/lib/fmt";

export default function MarginPage() {
  const [cost, setCost] = useState("");
  const [profit, setProfit] = useState("");
  const [tax, setTax] = useState("");
  const [fee, setFee] = useState("2");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const money = { integer: true, max: 999999999 } as const;
  const costP = parseAmount(cost, { ...money, label: "harga barang", positive: true });
  const profitP = parseAmount(profit, { ...money, label: "target keuntungan", optional: true });
  const taxP = parseAmount(tax, { ...money, label: "pajak", optional: true });
  const feeP = parseAmount(fee, { label: "biaya platform", max: 100, optional: true });

  const c = costP.value;
  const p = profitP.value;
  const t = taxP.value;
  const f = feeP.value;
  const anyError = costP.error || profitP.error || taxP.error || feeP.error;

  const subtotal = c + t + p;
  const feeAmount = Math.round(subtotal * (f / 100));
  const total = subtotal + feeAmount;

  const fields = [
    { id: "cost", label: "Harga barang (rupiah)", hint: "Harga beli di toko, sudah jadi rupiah", value: cost, set: setCost, res: costP },
    { id: "profit", label: "Target keuntungan (rupiah)", hint: "Untung yang Anda ambil per barang", value: profit, set: setProfit, res: profitP },
    { id: "tax", label: "Pajak impor per barang", hint: "Ambil dari halaman Bea cukai", value: tax, set: setTax, res: taxP },
  ];

  const show = (id: string, error: string) => Boolean(error && touched[id]);
  const blur = (id: string) => () => setTouched((x) => ({ ...x, [id]: true }));
  const feeErr = show("fee", feeP.error);
  const shownError = fields.some((x) => show(x.id, x.res.error)) || feeErr;

  return (
    <>
      <section className="band band--teal">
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
                      onChange={(e) => field.set(e.target.value)}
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
                </div>
              );
            })}

            <div className="field">
              <label className="field__label" htmlFor="fee">
                Biaya platform (persen)
              </label>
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
              <p className="paper__meta">Harga jual ke pelanggan · platform {f}%</p>
            </div>

            {c > 0 && !anyError ? (
              <>
                <dl className="rows">
                  <div className="rows__row">
                    <dt>Harga barang</dt>
                    <dd>{rp(c)}</dd>
                  </div>
                  {t > 0 && (
                    <div className="rows__row">
                      <dt>Pajak impor</dt>
                      <dd>{rp(t)}</dd>
                    </div>
                  )}
                  <div className="rows__row">
                    <dt>Untung</dt>
                    <dd>{rp(p)}</dd>
                  </div>
                  {f > 0 && (
                    <div className="rows__row">
                      <dt>Biaya platform {f}%</dt>
                      <dd>{rp(feeAmount)}</dd>
                    </div>
                  )}
                  <div className="rows__row rows__row--final">
                    <dt>Harga jual</dt>
                    <dd>{rp(total)}</dd>
                  </div>
                </dl>
                <p className="hint">Selama harga jual di atas {rp(subtotal)}, untung Anda masih utuh.</p>
              </>
            ) : (
              <div className="paper__empty">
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
