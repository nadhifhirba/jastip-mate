"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";
import { DUTY_FREE_USD, USD_TO_IDR, roundNota, taxFromUSD } from "@/lib/tax";
import { parseAmount, rp, typeAmount, NBSP } from "@/lib/fmt";
import { ConfirmButton } from "@/components/confirm-button";

interface Line {
  id: number;
  name: string;
  qty: string;
  yen: string;
}

const START: Line[] = [
  { id: 1, name: "Kamera instax mini 12", qty: "1", yen: "9.980" },
  { id: 2, name: "Film instax mini isi 20", qty: "2", yen: "2.100" },
];

function NameField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      id={id}
      className="cart__name"
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\s*\n\s*/g, " "))}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.preventDefault();
      }}
      placeholder="Nama barang"
      autoComplete="off"
      enterKeyHint="next"
    />
  );
}

export function focusCart() {
  document.getElementById("cart-first")?.focus();
}

export function CartReceipt() {
  const [lines, setLines] = useState<Line[]>(START);
  const [kurs, setKurs] = useState("108");
  const [fee, setFee] = useState("60.000");
  const [nextId, setNextId] = useState(3);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));
  const patch = (id: number, change: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...change } : l)));

  const parsed = lines.map((l) => ({
    line: l,
    qty: parseAmount(l.qty, { label: "jumlah", integer: true, positive: true, max: 999 }),
    yen: parseAmount(l.yen, { label: "harga yen", integer: true, positive: true, max: 99999999 }),
  }));
  const kursP = parseAmount(kurs, { label: "kurs", positive: true, max: 1000 });
  const feeP = parseAmount(fee, { label: "fee jastip", integer: true, optional: true, max: 99999999 });

  const rowError = parsed.reduce(
    (found, p, i) => found || (p.qty.error || p.yen.error ? `Baris ${i + 1}: ${p.qty.error || p.yen.error}` : ""),
    "",
  );
  const firstError = lines.length === 0 ? "Tambah satu barang dulu." : rowError || kursP.error || feeP.error;
  const valid = firstError === "";
  const rowsOk = lines.length > 0 && rowError === "";
  const priceOk = rowsOk && kursP.error === "";
  const dash = `Rp${NBSP}–`;

  const yenTotal = parsed.reduce((s, p) => s + p.qty.value * p.yen.value, 0);
  const goods = Math.round(yenTotal * kursP.value);
  const usd = goods / USD_TO_IDR;
  const tax = taxFromUSD(usd, false);
  const duty = tax.exceeds ? tax.taxIDR : 0;
  const exact = goods + feeP.value + duty;
  const total = roundNota(exact);
  const limitIDR = DUTY_FREE_USD * USD_TO_IDR;
  const used = priceOk ? Math.round((goods / limitIDR) * 100) : 0;
  const pct = Math.min(100, used);
  const over = priceOk && goods > limitIDR;
  const usedText = over ? `${used}%, lewat ${rp(goods - limitIDR)}` : `${used}% terpakai`;

  const copyNota = async () => {
    const rows = parsed
      .map((p) => `- ${p.line.name || "Barang"} x${p.qty.value}, ¥${p.yen.value.toLocaleString("id-ID")}`)
      .join("\n");
    const text = `Nota titipan, 10 Des 2026\n${rows}\nKurs ¥1 = Rp${NBSP}${kursP.value}\nFee jastip ${rp(feeP.value)}\nPajak impor ${rp(tax.exceeds ? duty : 0)}\nTotal ${rp(total)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="cart" id="nota" aria-label="Nota belanja yang bisa diubah">
      <div className="cart__paper">
        <div className="cart__head">
          <div>
            <p className="cart__store">Don Quijote Shibuya</p>
            <p className="cart__meta">10 Des 2026, 14.32 · Nota 0412</p>
          </div>
          <span className="cart__stamp">Contoh</span>
        </div>

        <dl
          className={`cart__glance${over ? " is-over" : ""}${valid && total >= 10_000_000 ? " is-long" : ""}`}
        >
          <div className="cart__glance-total">
            <dt>Perkiraan total</dt>
            <dd>{valid ? rp(total) : dash}</dd>
          </div>
          <div>
            <dt>Pajak impor</dt>
            <dd className={priceOk && tax.exceeds ? "is-duty" : undefined}>{priceOk ? rp(tax.exceeds ? duty : 0) : dash}</dd>
          </div>
          <div className="cart__glance-limit">
            <dt>Batas US$500</dt>
            <dd>
              <span className={over ? "is-duty" : undefined}>{priceOk ? usedText : "–"}</span>
              <div
                className="meter"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
                aria-valuetext={priceOk ? usedText : undefined}
                aria-label="Pemakaian batas bebas bea"
              >
                <div className={pct >= 100 ? "meter__fill meter__fill--over" : "meter__fill"} style={{ width: `${pct}%` }} />
              </div>
              {priceOk ? (
                <span className="cart__basis">
                  barang <span className="nowrap">{rp(goods)}</span> dari <span className="nowrap">{rp(limitIDR)}</span>
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
        <div className={`cart__glance-note${over ? " is-over" : ""}`}>
          <p className="cart__status" role="status">
            {!priceOk
              ? "Angka di nota menunggu baris yang salah dibetulkan."
              : tax.exceeds
              ? "Lewat US$500: bea masuk 10%, PPN 11%, PPh 10% dihitung dari selisihnya."
              : "Masih di bawah US$500, tidak kena bea masuk."}
          </p>
          {priceOk && tax.exceeds ? (
            <span className="cart__duty" aria-hidden="true">
              Kena bea
            </span>
          ) : null}
        </div>

        <p className="cart__cols" aria-hidden="true">
          <span>Nama barang</span>
          <span>Jumlah dan harga satuan</span>
        </p>
        <ul className="cart__items">
          {parsed.map(({ line: l, qty, yen }, i) => {
            const showQty = qty.error && (touched[`q${l.id}`] || l.qty !== "");
            const showYen = yen.error && (touched[`y${l.id}`] || l.yen !== "");
            return (
              <li className="cart__item" key={l.id}>
                <div className="cart__itemrow">
                  <label className="sr-only" htmlFor={`name-${l.id}`}>
                    Nama barang {i + 1}
                  </label>
                  <NameField id={`name-${l.id}`} value={l.name} onChange={(name) => patch(l.id, { name })} />
                  <label className="cart__qty">
                    <span className="sr-only">Jumlah {l.name || `barang ${i + 1}`}</span>
                    <span className="cart__tag" aria-hidden="true">Jml</span>
                    <span aria-hidden="true">×</span>
                    <input
                      className="cart__field cart__field--qty"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      enterKeyHint="next"
                      value={l.qty}
                      aria-invalid={showQty ? true : undefined}
                      aria-describedby={showQty ? `err-q${l.id}` : undefined}
                      onBlur={() => touch(`q${l.id}`)}
                      onChange={(e) => patch(l.id, { qty: e.target.value })}
                    />
                  </label>
                  <label className="cart__yen">
                    <span className="sr-only">Harga satuan {l.name || `barang ${i + 1}`} dalam yen</span>
                    <span className="cart__tag" aria-hidden="true">Harga</span>
                    <span aria-hidden="true">¥</span>
                    <input
                      id={i === 0 ? "cart-first" : `yen-${l.id}`}
                      className="cart__field"
                      inputMode="numeric"
                      enterKeyHint="next"
                      placeholder="Harga"
                      value={l.yen}
                      aria-invalid={showYen ? true : undefined}
                      aria-describedby={showYen ? `err-y${l.id}` : undefined}
                      onBlur={() => touch(`y${l.id}`)}
                      onChange={(e) => patch(l.id, { yen: typeAmount(e.target.value, false, l.yen) })}
                    />
                  </label>
                  <ConfirmButton
                    className="destroy--icon"
                    label={`Hapus ${l.name || `barang ${i + 1}`}`}
                    onConfirm={() => setLines((ls) => ls.filter((x) => x.id !== l.id))}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </ConfirmButton>
                </div>
                {showQty && (
                  <p className="field-err" id={`err-q${l.id}`}>
                    {qty.error}
                  </p>
                )}
                {showYen && (
                  <p className="field-err" id={`err-y${l.id}`}>
                    {yen.error}
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className="cart__add"
          onClick={() => {
            setLines((ls) => [...ls, { id: nextId, name: "", qty: "1", yen: "" }]);
            setNextId(nextId + 1);
          }}
        >
          <Plus size={18} aria-hidden="true" />
          Tambah barang
        </button>

        <div className="cart__tear" aria-hidden="true" />

        <dl className="cart__sum">
          <div className="cart__row cart__row--read">
            <dt>Subtotal</dt>
            <dd>
              ¥{NBSP}
              {rowsOk ? yenTotal.toLocaleString("id-ID") : "–"}
            </dd>
          </div>
          <div className="cart__row">
            <dt>
              <label htmlFor="kurs">Kurs ¥1 =</label>
              <span className="kurs-note" id="kurs-note">
                kurs contoh, 10 Des
              </span>
            </dt>
            <dd>
              <span className="cart__yen">
                <span aria-hidden="true">Rp</span>
                <input
                  id="kurs"
                  className="cart__field cart__field--wide"
                  inputMode="decimal"
                  value={kurs}
                  aria-invalid={kursP.error ? true : undefined}
                  aria-describedby={kursP.error ? "kurs-note err-kurs" : "kurs-note"}
                  onChange={(e) => setKurs(e.target.value)}
                />
              </span>
            </dd>
          </div>
          {kursP.error && (
            <div>
              <dd className="field-err" id="err-kurs">
                {kursP.error}
              </dd>
            </div>
          )}
          <div className="cart__row cart__row--read">
            <dt>Harga barang</dt>
            <dd>{priceOk ? rp(goods) : dash}</dd>
          </div>
          <div className="cart__row">
            <dt>
              <label htmlFor="fee">Fee jastip</label>
            </dt>
            <dd>
              <span className="cart__yen">
                <span aria-hidden="true">Rp</span>
                <input
                  id="fee"
                  className="cart__field cart__field--wide"
                  inputMode="numeric"
                  value={fee}
                  aria-invalid={feeP.error ? true : undefined}
                  aria-describedby={feeP.error ? "err-fee" : undefined}
                  onChange={(e) => setFee(typeAmount(e.target.value, false, fee))}
                />
              </span>
            </dd>
          </div>
          {feeP.error && (
            <div>
              <dd className="field-err" id="err-fee">
                {feeP.error}
              </dd>
            </div>
          )}
          {valid && total > exact && (
            <div className="cart__row cart__row--read">
              <dt>Pembulatan ke Rp{NBSP}1.000</dt>
              <dd>{rp(total - exact)}</dd>
            </div>
          )}
        </dl>

        <p className={over ? "cart__total is-over" : "cart__total"}>
          <span className="cart__total-label">Total, dibulatkan ke atas</span>
          <span className="cart__total-fig">{valid ? rp(total) : dash}</span>
        </p>

        <div className="cart__copy">
          <button type="button" className="btn btn--block" disabled={!valid} onClick={copyNota} aria-describedby="copy-reason">
            {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            {copied ? "Tersalin" : "Salin nota"}
          </button>
          <p className="cart__reason" id="copy-reason">
            {valid ? "Teks nota siap ditempel ke WhatsApp." : `Belum bisa disalin. ${firstError}`}
          </p>
        </div>

        <div className="cart__barcode" aria-hidden="true" />
        <p className="cart__foot">Terima kasih sudah titip. Kurs contoh, harga bisa berubah di toko.</p>
      </div>
    </section>
  );
}
