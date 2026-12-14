"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { calculateTax, progressPercent, CURRENCY_LABELS, CURRENCY_SYMBOL as symbols, toUSD, USD_TO_IDR } from "@/lib/tax";

function Both({ usdValue }: { usdValue: number }) {
  return (
    <span className="both">
      <span className="num">{rp(Math.round(usdValue * USD_TO_IDR))}</span>
      <span className="micro">{usd(usdValue)}</span>
    </span>
  );
}
import type { TaxItem } from "@/lib/store";
import { parseAmount, rp, typeAmount, usd } from "@/lib/fmt";
import { ConfirmButton } from "@/components/confirm-button";
import { Mark } from "@/components/logo";

const currencies = Object.keys(CURRENCY_LABELS) as TaxItem["currency"][];

export default function CalculatorPage() {
  const { taxItems, addTaxItem, removeTaxItem, clearTaxItems, npwp, toggleNpwp } = useStore();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<TaxItem["currency"]>("JPY");
  const [price, setPrice] = useState("");
  const [touched, setTouched] = useState({ name: false, price: false });

  const pct = progressPercent(taxItems);
  const tax = calculateTax(taxItems, npwp);

  const priceP = parseAmount(price, { label: "harga", positive: true, max: 999999999 });
  const nameError = name.trim() === "" ? "Isi nama barang." : "";
  const showName = nameError && touched.name;
  const showPrice = priceP.error && (touched.price || price !== "");
  const firstError = nameError || priceP.error;
  const ready = firstError === "";
  const started = touched.name || touched.price || name.trim() !== "" || price.trim() !== "";
  const unshown = [showName ? "" : nameError, showPrice ? "" : priceP.error].filter(Boolean);

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    addTaxItem({ id: "", name: name.trim(), currency, price: priceP.value });
    setName("");
    setPrice("");
    setTouched({ name: false, price: false });
  };

  return (
    <>
      <section className="band band--paper page-hero">
        <div className="wrap page-head">
          <h1 className="page-title">Bea cukai</h1>
          <p className="lede">
            Isi harga struk. Bea dan pajak dihitung otomatis.
          </p>
        </div>
      </section>

      <section className="band band--paper">
        <div className="wrap split">
          <form className="form" onSubmit={handleAdd} noValidate>
            <div className="field">
              <label className="field__label" htmlFor="item-name">
                Nama barang
              </label>
              <input
                id="item-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                aria-invalid={showName ? true : undefined}
                aria-describedby={showName ? "err-name" : undefined}
                placeholder="Kamera instax mini 12"
                autoComplete="off"
              />
              {showName && (
                <p className="field-err" id="err-name">
                  {nameError}
                </p>
              )}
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
                    onChange={(e) => setPrice(typeAmount(e.target.value, true, price))}
                    onBlur={() => setTouched((t) => ({ ...t, price: true }))}
                    inputMode="decimal"
                    aria-invalid={showPrice ? true : undefined}
                    aria-describedby={showPrice ? "err-price" : "price-hint"}
                    placeholder="9.980"
                  />
                </div>
                {showPrice && (
                  <p className="field-err" id="err-price">
                    {priceP.error}
                  </p>
                )}
              </div>
            </div>

            <p className="hint" id="price-hint">
              Isi sesuai mata uang yang dipilih, bukan rupiah. Pakai koma untuk sen, contoh 12,50.
            </p>

            <div>
              <button type="submit" className="btn btn--block" disabled={!ready} aria-describedby="add-reason">
                <Plus size={18} aria-hidden="true" />
                Tambah ke nota
              </button>
              <p className="reason" id="add-reason">
                {ready
                  ? "Siap ditambahkan."
                  : started
                    ? `Belum bisa ditambahkan. ${unshown[0] ?? "Perbaiki isian yang ditandai di atas."}`
                    : "Isi nama barang dan harga di struk."}
              </p>
            </div>
          </form>

          <section className="paper" aria-label="Nota bea cukai">
            <div className="paper__head">
              <p className="paper__store">Nota bea cukai</p>
              <p className="paper__meta">PMK 34/2025 · {taxItems.length} barang</p>
            </div>

            {taxItems.length === 0 ? (
              <div className="paper__empty">
                <Mark className="empty-mark" />
                <p className="paper__empty-title">Nota masih kosong.</p>
                <p>Barang yang Anda tambah dari formulir muncul di sini, lengkap dengan bea dan pajaknya. Harganya boleh yen, won, atau dolar.</p>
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
                    <Both usdValue={toUSD(item.price, item.currency)} />
                    <ConfirmButton
                      className="destroy--icon"
                      label={`Hapus ${item.name}`}
                      onConfirm={() => removeTaxItem(item.id)}
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </ConfirmButton>
                  </li>
                ))}
              </ul>
            )}

            <div className="paper__tear" aria-hidden="true" />

            {taxItems.length > 0 && (
              <>
                <div className="cart__limit">
                  <div className="cart__limit-row">
                    <span>Batas US$500</span>
                    <span>{usd(tax.totalUSD)}</span>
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
                    <dd>
                      <Both usdValue={tax.totalUSD} />
                    </dd>
                  </div>
                  {tax.exceeds && (
                    <>
                      <div className="rows__row">
                        <dt>Bea masuk 10%</dt>
                        <dd>
                          <Both usdValue={tax.duty} />
                        </dd>
                      </div>
                      <div className="rows__row">
                        <dt>PPN 11%</dt>
                        <dd>
                          <Both usdValue={tax.ppn} />
                        </dd>
                      </div>
                      <div className="rows__row">
                        <dt>PPh {npwp ? "7,5%" : "10%"}</dt>
                        <dd>
                          <Both usdValue={tax.pph} />
                        </dd>
                      </div>
                    </>
                  )}
                  <div className="rows__row rows__row--final">
                    <dt>Pajak impor</dt>
                    <dd>{rp(tax.taxIDR)}</dd>
                  </div>
                </dl>

                <p role="status" className={tax.exceeds ? "stamp stamp--over" : "stamp"}>
                  {tax.exceeds ? "Lewat US$500, siapkan bea cukai" : "Aman, masih di bawah US$500"}
                </p>

                <ConfirmButton
                  className="destroy--text"
                  label="Kosongkan nota"
                  confirmText="Yakin kosongkan?"
                  onConfirm={clearTaxItems}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Kosongkan nota
                </ConfirmButton>
              </>
            )}

            <p className="paper__foot">Kurs pajak US$1 = Rp&nbsp;16.200. Angka ini perkiraan, nilai resmi dari petugas.</p>
          </section>
        </div>
      </section>
    </>
  );
}
