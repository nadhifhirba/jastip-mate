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
    {
      id: "cost",
      label: "Harga barang (rupiah)",
      hint: "Harga beli di toko Jepang, sudah jadi rupiah",
      value: cost,
      set: setCost,
    },
    {
      id: "profit",
      label: "Target keuntungan (rupiah)",
      hint: "Untung yang Anda ambil per barang",
      value: profit,
      set: setProfit,
    },
    {
      id: "tax",
      label: "Perkiraan pajak per barang",
      hint: "Ambil dari kalkulator bea cukai",
      value: tax,
      set: setTax,
    },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-head__row">
          <h1 className="page-title">Kalkulator margin</h1>
          <p className="label">Hitung mundur dari target untung</p>
        </div>
        <p className="lede">Tentukan untung yang Anda mau, lalu lihat harga jual yang masuk akal.</p>
      </div>

      <div className="split">
        <div className="form">
          {fields.map((field) => (
            <div className="field" key={field.id}>
              <label className="field__label" htmlFor={field.id}>
                {field.label}
              </label>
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

          <p className="micro">
            Biaya platform dihitung dari harga barang, pajak, dan untung, bukan dari harga jual.
          </p>
        </div>

        <div className="receipt">
          <div className="receipt__head">
            <p className="receipt__store">Penawaran</p>
            <p className="receipt__meta">
              Harga jual ke pelanggan
              <br />
              biaya platform {f}%
            </p>
          </div>

          <hr className="receipt__rule" />

          {c > 0 ? (
            <div className="result">
              <div className="result__rows">
                <p className="result__row">
                  <span>Harga barang</span>
                  <span className="num">{formatIDR(c)}</span>
                </p>
                {t > 0 && (
                  <p className="result__row">
                    <span>Pajak</span>
                    <span className="num">{formatIDR(t)}</span>
                  </p>
                )}
                <p className="result__row">
                  <span>Margin keuntungan</span>
                  <span className="num">{formatIDR(p)}</span>
                </p>
                {f > 0 && (
                  <p className="result__row">
                    <span>Biaya platform {f}%</span>
                    <span className="num">{formatIDR(feeAmount)}</span>
                  </p>
                )}
                <p className="result__row result__row--final">
                  <span>Harga jual</span>
                  <span className="num">{formatIDR(total)}</span>
                </p>
              </div>

              <p className="hand result__hand">kirim angka ini ke pelanggan</p>

              <p className="micro">
                Selama harga jual di atas {formatIDR(subtotal)}, untung Anda masih utuh.
              </p>
            </div>
          ) : (
            <div className="empty" style={{ border: 0, padding: "var(--space-lg) 0" }}>
              <p className="empty__title">Belum ada harga.</p>
              <p className="empty__line">
                Isi harga barang di kolom kiri. Pajak dan biaya platform boleh dikosongkan dulu.
              </p>
            </div>
          )}

          <p className="receipt__foot">
            <span>Dihitung di browser</span>
            <span>Tanpa simpan</span>
          </p>
        </div>
      </div>
    </div>
  );
}
