"use client";

import { useState } from "react";

const formatIDR = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function MarginPage() {
  const [cost, setCost] = useState("");
  const [profit, setProfit] = useState("");
  const [tax, setTax] = useState("");
  const [fee, setFee] = useState("2");

  const c = Number(cost) || 0;
  const p = Number(profit) || 0;
  const t = Number(tax) || 0;
  const f = Number(fee) || 0;

  const subtotal = c + t + p;
  const feeAmount = Math.round(subtotal * (f / 100));
  const total = subtotal + feeAmount;

  const fields = [
    { id: "cost", label: "Harga barang (rupiah)", hint: "Harga beli di toko, sudah jadi rupiah", value: cost, set: setCost },
    { id: "profit", label: "Target keuntungan (rupiah)", hint: "Untung yang Anda ambil per barang", value: profit, set: setProfit },
    { id: "tax", label: "Perkiraan pajak per barang", hint: "Ambil dari kalkulator bea cukai", value: tax, set: setTax },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Kalkulator margin</h1>
        <p className="lede">Tentukan untung yang Anda mau, lalu lihat harga jual yang harus dikirim ke pelanggan.</p>
      </div>

      <div className="split">
        <div className="form">
          {fields.map((field) => (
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
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={field.value}
                  onChange={(e) => field.set(e.target.value)}
                  placeholder={field.hint}
                />
              </div>
            </div>
          ))}

          <div className="field">
            <label className="field__label" htmlFor="fee">
              Biaya platform (persen)
            </label>
            <input
              id="fee"
              className="input"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
            />
          </div>

          <p className="hint">Biaya platform dihitung dari harga barang, pajak, dan untung, bukan dari harga jual.</p>
        </div>

        <section className="paper" aria-label="Penawaran harga">
          <div className="paper__head">
            <p className="paper__store">Penawaran</p>
            <p className="paper__meta">Harga jual ke pelanggan · platform {f}%</p>
          </div>

          {c > 0 ? (
            <>
              <dl className="rows">
                <div className="rows__row">
                  <dt>Harga barang</dt>
                  <dd>{formatIDR(c)}</dd>
                </div>
                {t > 0 && (
                  <div className="rows__row">
                    <dt>Pajak</dt>
                    <dd>{formatIDR(t)}</dd>
                  </div>
                )}
                <div className="rows__row">
                  <dt>Margin keuntungan</dt>
                  <dd>{formatIDR(p)}</dd>
                </div>
                {f > 0 && (
                  <div className="rows__row">
                    <dt>Biaya platform {f}%</dt>
                    <dd>{formatIDR(feeAmount)}</dd>
                  </div>
                )}
                <div className="rows__row rows__row--final">
                  <dt>Harga jual</dt>
                  <dd>{formatIDR(total)}</dd>
                </div>
              </dl>
              <p className="hint">Selama harga jual di atas {formatIDR(subtotal)}, untung Anda masih utuh.</p>
            </>
          ) : (
            <div className="paper__empty">
              <p className="paper__empty-title">Belum ada harga.</p>
              <p>Isi harga barang dari formulir. Pajak dan biaya platform boleh dikosongkan dulu.</p>
            </div>
          )}

          <div className="paper__tear" aria-hidden="true" />
          <p className="paper__foot">Dihitung di browser, tidak disimpan.</p>
        </section>
      </div>
    </div>
  );
}
