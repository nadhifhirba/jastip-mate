"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { DUTY_FREE_USD, USD_TO_IDR, taxFromUSD } from "@/lib/tax";

interface Line {
  id: number;
  name: string;
  qty: number;
  yen: number;
}

const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const digits = (e: ChangeEvent<HTMLInputElement>) => Number(e.target.value.replace(/\D/g, "")) || 0;
const show = (n: number) => (n ? n.toLocaleString("id-ID") : "");

const START: Line[] = [
  { id: 1, name: "Kamera instax mini 12", qty: 1, yen: 9980 },
  { id: 2, name: "Film instax mini isi 20", qty: 2, yen: 1480 },
];

export function focusCart() {
  document.getElementById("cart-first")?.focus();
}

export function CartReceipt() {
  const [lines, setLines] = useState<Line[]>(START);
  const [kurs, setKurs] = useState(108);
  const [ongkir, setOngkir] = useState(35000);
  const [nextId, setNextId] = useState(3);

  const patch = (id: number, change: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...change } : l)));

  const yenTotal = lines.reduce((s, l) => s + l.qty * l.yen, 0);
  const goods = Math.round(yenTotal * kurs);
  const usd = goods / USD_TO_IDR;
  const tax = taxFromUSD(usd, false);
  const duty = Math.round((tax.duty + tax.ppn + tax.pph) * USD_TO_IDR);
  const exact = goods + ongkir + (tax.exceeds ? tax.taxIDR : 0);
  const total = Math.ceil(exact / 1000) * 1000;
  const limitIDR = DUTY_FREE_USD * USD_TO_IDR;
  const pct = Math.min(100, Math.round((goods / limitIDR) * 100));

  return (
    <section className="cart" id="nota" aria-label="Nota belanja yang bisa diubah">
      <div className="cart__bar">
        <span className="cart__bar-title">Keranjang titipan</span>
        <span className="cart__stamp">Contoh</span>
      </div>

      <div className="cart__paper">
        <div className="cart__head">
          <p className="cart__store">Don Quijote Shibuya</p>
          <p className="cart__meta">9 Des 2026, 14:32 · Nota 0412</p>
        </div>

        <ul className="cart__items">
          {lines.map((l, i) => (
            <li className="cart__item" key={l.id}>
              <label className="sr-only" htmlFor={`name-${l.id}`}>
                Nama barang {i + 1}
              </label>
              <input
                id={`name-${l.id}`}
                className="cart__name"
                value={l.name}
                onChange={(e) => patch(l.id, { name: e.target.value })}
                placeholder="Nama barang"
                autoComplete="off"
              />
              <label className="sr-only" htmlFor={`qty-${l.id}`}>
                Jumlah {l.name || `barang ${i + 1}`}
              </label>
              <span className="cart__qty">
                <span aria-hidden="true">×</span>
                <input
                  id={`qty-${l.id}`}
                  className="cart__field cart__field--qty"
                  inputMode="numeric"
                  value={show(l.qty)}
                  onChange={(e) => patch(l.id, { qty: digits(e) })}
                />
              </span>
              <label className="sr-only" htmlFor={`yen-${l.id}`}>
                Harga satuan {l.name || `barang ${i + 1}`} dalam yen
              </label>
              <span className="cart__yen">
                <span aria-hidden="true">¥</span>
                <input
                  id={i === 0 ? "cart-first" : `yen-${l.id}`}
                  className="cart__field"
                  inputMode="numeric"
                  value={show(l.yen)}
                  onChange={(e) => patch(l.id, { yen: digits(e) })}
                />
              </span>
              <button
                type="button"
                className="cart__remove"
                onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))}
                aria-label={`Hapus ${l.name || `barang ${i + 1}`}`}
              >
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="cart__add"
          onClick={() => {
            setLines((ls) => [...ls, { id: nextId, name: "", qty: 1, yen: 0 }]);
            setNextId(nextId + 1);
          }}
        >
          <Plus size={16} aria-hidden="true" />
          Tambah barang
        </button>

        <div className="cart__tear" aria-hidden="true" />

        <dl className="cart__sum">
          <div className="cart__row">
            <dt>Subtotal</dt>
            <dd>¥{yenTotal.toLocaleString("id-ID")}</dd>
          </div>
          <div className="cart__row">
            <dt>
              <label htmlFor="kurs">Kurs ¥1 =</label>
            </dt>
            <dd>
              <span className="cart__yen cart__yen--kurs">
                <span aria-hidden="true">Rp</span>
                <input
                  id="kurs"
                  className="cart__field"
                  inputMode="numeric"
                  value={show(kurs)}
                  onChange={(e) => setKurs(digits(e))}
                />
              </span>
            </dd>
          </div>
          <div className="cart__row">
            <dt>Harga barang</dt>
            <dd>{rp(goods)}</dd>
          </div>
          <div className="cart__row">
            <dt>
              <label htmlFor="ongkir">Ongkir</label>
            </dt>
            <dd>
              <span className="cart__yen cart__yen--kurs">
                <span aria-hidden="true">Rp</span>
                <input
                  id="ongkir"
                  className="cart__field"
                  inputMode="numeric"
                  value={show(ongkir)}
                  onChange={(e) => setOngkir(digits(e))}
                />
              </span>
            </dd>
          </div>
          <div className={tax.exceeds ? "cart__row cart__row--duty" : "cart__row"}>
            <dt>Bea masuk + PPN + PPh</dt>
            <dd>{tax.exceeds ? rp(duty) : "Rp 0"}</dd>
          </div>
        </dl>

        <div className="cart__limit">
          <div className="cart__limit-row">
            <span>Batas bebas bea $500 = {rp(limitIDR)}</span>
            <span>{pct}%</span>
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
          <p className="cart__status" role="status">
            {tax.exceeds
              ? `Lewat $500: bea masuk 10%, PPN 11%, PPh 10% dihitung dari selisihnya.`
              : "Masih di bawah $500, tidak kena bea masuk."}
          </p>
        </div>

        <p className="cart__total">
          <span>Total, dibulatkan ke atas</span>
          <span className="cart__total-fig">{rp(total)}</span>
        </p>

        <div className="cart__barcode" aria-hidden="true" />
        <p className="cart__foot">Terima kasih sudah titip. Kurs contoh, harga bisa berubah di toko.</p>
      </div>
    </section>
  );
}
