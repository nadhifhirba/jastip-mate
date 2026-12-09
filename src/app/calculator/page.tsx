"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { calculateTax, progressPercent, CURRENCY_LABELS, toUSD, USD_TO_IDR } from "@/lib/tax";
import type { TaxItem } from "@/lib/store";

const currencies = Object.keys(CURRENCY_LABELS) as TaxItem["currency"][];

const symbols: Record<TaxItem["currency"], string> = {
  JPY: "¥",
  KRW: "₩",
  THB: "฿",
  SGD: "S$",
  USD: "$",
  MYR: "RM",
};

const formatUSD = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatIDR = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function CalculatorPage() {
  const { taxItems, addTaxItem, removeTaxItem, clearTaxItems, npwp, toggleNpwp } = useStore();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<TaxItem["currency"]>("JPY");
  const [price, setPrice] = useState("");

  const pct = progressPercent(taxItems);
  const tax = calculateTax(taxItems, npwp);
  const ready = name.trim().length > 0 && Number(price) > 0;

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    addTaxItem({ id: "", name: name.trim(), currency, price: Number(price) });
    setName("");
    setPrice("");
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Kalkulator bea cukai</h1>
        <p className="lede">
          Masukkan harga dari struk. Batas bebas bea $500 (Rp {(500 * USD_TO_IDR).toLocaleString("id-ID")}) per
          penumpang, bea masuk dan pajaknya dihitung otomatis.
        </p>
      </div>

      <div className="split">
        <form className="form" onSubmit={handleAdd}>
          <div className="field">
            <label className="field__label" htmlFor="item-name">
              Nama barang
            </label>
            <input
              id="item-name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Kamera instax mini 12"
              autoComplete="off"
            />
          </div>

          <div className="form__grid">
            <div className="field">
              <label className="field__label" htmlFor="item-currency">
                Mata uang
              </label>
              <select
                id="item-currency"
                className="select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as TaxItem["currency"])}
              >
                {currencies.map((c) => (
                  <option key={c} value={c}>
                    {CURRENCY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="item-price">
                Harga di struk
              </label>
              <div className="prefixed">
                <span className="prefixed__sym" aria-hidden="true">
                  {symbols[currency]}
                </span>
                <input
                  id="item-price"
                  className="input"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  placeholder="9980"
                />
              </div>
            </div>
          </div>

          <p className="hint">Isi sesuai mata uang yang dipilih, bukan rupiah.</p>

          <button type="submit" className="btn btn--block" disabled={!ready}>
            <Plus size={18} aria-hidden="true" />
            Tambah ke nota
          </button>
        </form>

        <section className="paper" aria-label="Nota bea cukai">
          <div className="paper__head">
            <p className="paper__store">Nota bea cukai</p>
            <p className="paper__meta">PMK 34/2025 · {taxItems.length} barang</p>
          </div>

          {taxItems.length === 0 ? (
            <div className="paper__empty">
              <p className="paper__empty-title">Nota masih kosong.</p>
              <p>Tambah barang pertama dari formulir. Harganya boleh yen, won, atau dolar.</p>
              <ul className="ghost-lines" aria-hidden="true">
                <li>
                  <span>Barang 1</span>
                  <span>$ 0,00</span>
                </li>
                <li>
                  <span>Barang 2</span>
                  <span>$ 0,00</span>
                </li>
              </ul>
            </div>
          ) : (
            <ul className="paper__items">
              {taxItems.map((item) => (
                <li key={item.id} className="paper__item">
                  <span className="paper__item-name">
                    {item.name}
                    <span className="micro">
                      {symbols[item.currency]}
                      {item.price.toLocaleString("id-ID")}
                    </span>
                  </span>
                  <span className="num">{formatUSD(toUSD(item.price, item.currency))}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeTaxItem(item.id)}
                    aria-label={`Hapus ${item.name}`}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="paper__tear" aria-hidden="true" />

          {taxItems.length > 0 && (
            <>
              <div className="cart__limit">
                <div className="cart__limit-row">
                  <span>Batas $500</span>
                  <span>{formatUSD(tax.totalUSD)}</span>
                </div>
                <div
                  className="meter"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  aria-label="Pemakaian batas bebas bea"
                >
                  <div className={pct >= 100 ? "meter__fill meter__fill--over" : "meter__fill"} style={{ width: `${pct}%` }} />
                </div>
              </div>

              <label className="check">
                <input type="checkbox" checked={npwp} onChange={toggleNpwp} />
                Punya NPWP, PPh 7,5%
              </label>

              <dl className="rows">
                <div className="rows__row">
                  <dt>Subtotal</dt>
                  <dd>{formatUSD(tax.totalUSD)}</dd>
                </div>
                {tax.exceeds && (
                  <>
                    <div className="rows__row">
                      <dt>Bea masuk 10%</dt>
                      <dd>{formatUSD(tax.duty)}</dd>
                    </div>
                    <div className="rows__row">
                      <dt>PPN 11%</dt>
                      <dd>{formatUSD(tax.ppn)}</dd>
                    </div>
                    <div className="rows__row">
                      <dt>PPh {npwp ? "7,5%" : "10%"}</dt>
                      <dd>{formatUSD(tax.pph)}</dd>
                    </div>
                  </>
                )}
                <div className="rows__row rows__row--final">
                  <dt>Estimasi pajak</dt>
                  <dd>{formatIDR(tax.taxIDR)}</dd>
                </div>
              </dl>

              <p role="status" className={tax.exceeds ? "stamp stamp--over" : "stamp"}>
                {tax.exceeds ? "Lewat $500, siapkan bea cukai" : "Aman, masih di bawah $500"}
              </p>

              <button type="button" className="btn btn--ghost btn--small" onClick={clearTaxItems}>
                <Trash2 size={16} aria-hidden="true" />
                Kosongkan nota
              </button>
            </>
          )}

          <p className="paper__foot">Kurs pajak 1 USD = Rp 16.200. Angka ini perkiraan, nilai resmi dari petugas.</p>
        </section>
      </div>
    </div>
  );
}
