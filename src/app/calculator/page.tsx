"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { calculateTax, progressPercent, CURRENCY_LABELS, toUSD } from "@/lib/tax";
import type { TaxItem } from "@/lib/store";

const currencies = Object.keys(CURRENCY_LABELS) as TaxItem["currency"][];

const formatUSD = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatIDR = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function CalculatorPage() {
  const { taxItems, addTaxItem, removeTaxItem, clearTaxItems, npwp, toggleNpwp } = useStore();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<TaxItem["currency"]>("JPY");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

  const pct = progressPercent(taxItems);
  const tax = calculateTax(taxItems, npwp);

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !price) {
      setError("Nama barang dan harganya masih kosong.");
      return;
    }
    addTaxItem({ id: "", name: name.trim(), currency, price: Number(price) });
    setName("");
    setPrice("");
    setError("");
  };

  return (
    <div className="page page--calc">
      <div className="page-head">
        <div className="page-head__row">
          <h1 className="page-title">Kalkulator bea cukai</h1>
          <p className="label page-head__eyebrow">Batas bebas bea $500 per penumpang</p>
        </div>
        <p className="lede">Masukkan harga dari nota, bea masuk dan pajaknya dihitung otomatis.</p>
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
              <div className="select-wrap">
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
                <span className="select-wrap__mark" aria-hidden="true" />
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="item-price">
                Harga di nota
              </label>
              <input
                id="item-price"
                className="input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="1480"
              />
            </div>
          </div>

          {error && (
            <p className="form__error" role="alert" aria-live="polite">
              {error}
            </p>
          )}

          <div className="form__actions">
            <button type="submit" className="btn">
              <Plus size={16} aria-hidden="true" />
              Tambah ke nota
            </button>
          </div>
          <p className="micro">Isi harga sesuai mata uang yang dipilih, bukan rupiah.</p>
        </form>

        <div className="receipt">
          <div className="receipt__head">
            <p className="receipt__store">Nota bea cukai</p>
            <p className="receipt__meta">
              PMK 34/2025
              <br />
              {taxItems.length} barang di nota
            </p>
          </div>

          <hr className="receipt__rule" />

          {taxItems.length === 0 ? (
            <div className="empty" style={{ border: 0, padding: "var(--space-lg) 0" }}>
              <p className="empty__title">Nota masih kosong.</p>
              <p className="empty__line">
                Tambah barang pertama dari kolom kiri. Harganya boleh dalam yen, won, atau dolar.
              </p>
            </div>
          ) : (
            <ul className="receipt__items">
              {taxItems.map((item) => (
                <li key={item.id} className="receipt__item">
                  <span className="receipt__item-name">
                    {item.name}
                    <span className="micro" style={{ display: "block" }}>
                      {item.price.toLocaleString("id-ID")} {item.currency}
                    </span>
                  </span>
                  <span className="num">{formatUSD(toUSD(item.price, item.currency))}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeTaxItem(item.id)}
                    aria-label={`Hapus ${item.name}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <hr className="receipt__rule" />

          {taxItems.length > 0 && (
            <>
              <div className="meter-block">
                <div className="meter-block__row">
                  <span>Batas $500</span>
                  <span className="num">{formatUSD(tax.totalUSD)} dari $500</span>
                </div>
                <div
                  className="meter"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  aria-label="Pemakaian batas bebas bea"
                >
                  <div
                    className={pct >= 100 ? "meter__fill meter__fill--over" : "meter__fill"}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <label className="check">
                <input type="checkbox" checked={npwp} onChange={toggleNpwp} />
                Punya NPWP, PPh 7,5%
              </label>

              <div className="result">
                <div className="result__rows">
                  <p className="result__row">
                    <span>Subtotal</span>
                    <span className="num">{formatUSD(tax.totalUSD)}</span>
                  </p>
                  {tax.exceeds && (
                    <>
                      <p className="result__row">
                        <span>Bea masuk 10%</span>
                        <span className="num">{formatUSD(tax.duty)}</span>
                      </p>
                      <p className="result__row">
                        <span>PPN 11%</span>
                        <span className="num">{formatUSD(tax.ppn)}</span>
                      </p>
                      <p className="result__row">
                        <span>PPh {npwp ? "7,5%" : "10%"}</span>
                        <span className="num">{formatUSD(tax.pph)}</span>
                      </p>
                    </>
                  )}
                  <p className="result__row result__row--final">
                    <span>Estimasi pajak</span>
                    <span className="num">{formatIDR(tax.taxIDR)}</span>
                  </p>
                </div>

                <p
                  role="status"
                  aria-live="polite"
                  className={tax.exceeds ? "stamp stamp--over" : "stamp"}
                >
                  {tax.exceeds ? "Lewat $500, siapkan bea cukai" : "Aman, masih di bawah $500"}
                </p>

                <p className="micro">
                  Angka ini perkiraan. Nilai resmi tetap dari petugas bea cukai.
                </p>

                <div className="form__actions">
                  <button type="button" className="btn btn--ghost btn--small" onClick={clearTaxItems}>
                    <Trash2 size={14} aria-hidden="true" />
                    Kosongkan nota
                  </button>
                </div>
              </div>
            </>
          )}

          <p className="receipt__foot">
            <span>Kurs 1 USD = Rp 16.200</span>
            <span>PMK 34/2025</span>
          </p>
        </div>
      </div>
    </div>
  );
}
