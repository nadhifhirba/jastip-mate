"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ChevronRight, Plus, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Order } from "@/lib/store";
import { CURRENCY_LABELS, orderIDR } from "@/lib/tax";
import { parseAmount, rp } from "@/lib/fmt";
import { ConfirmButton } from "@/components/confirm-button";

const statusLabel: Record<Order["status"], string> = {
  pending: "Menunggu",
  purchased: "Dibeli",
  delivered: "Diantar",
};

const statusFlow: Order["status"][] = ["pending", "purchased", "delivered"];

const blankForm = {
  customerName: "",
  itemName: "",
  variant: "",
  quantity: "1",
  price: "",
  currency: "JPY" as Order["currency"],
  jastipFee: "",
};

export default function OrdersPage() {
  const { orders, addOrder, updateOrderStatus, removeOrder } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Order["status"] | "all">("all");
  const [form, setForm] = useState(blankForm);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("baru")) setShowForm(true);
  }, []);

  const customerError = form.customerName.trim() === "" ? "Isi nama pelanggan." : "";
  const itemError = form.itemName.trim() === "" ? "Isi nama barang." : "";
  const qtyP = parseAmount(form.quantity, { label: "jumlah", integer: true, positive: true, max: 999 });
  const priceP = parseAmount(form.price, { label: "harga satuan", positive: true, max: 999999999 });
  const feeP = parseAmount(form.jastipFee, { label: "fee jastip", integer: true, optional: true, max: 99999999 });
  const errors = {
    customer: customerError,
    item: itemError,
    quantity: qtyP.error,
    price: priceP.error,
    fee: feeP.error,
  };
  const firstError = customerError || itemError || qtyP.error || priceP.error || feeP.error;
  const valid = firstError === "";

  const shown = (key: keyof typeof errors, raw: string) => errors[key] && (touched[key] || raw !== "");
  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    addOrder({
      id: "",
      customerName: form.customerName.trim(),
      itemName: form.itemName.trim(),
      variant: form.variant.trim(),
      quantity: qtyP.value,
      price: priceP.value,
      currency: form.currency,
      jastipFee: feeP.value,
      status: "pending",
      createdAt: Date.now(),
    });
    setForm(blankForm);
    setTouched({});
    setShowForm(false);
  };

  const advance = (order: Order) => {
    const idx = statusFlow.indexOf(order.status);
    if (idx < statusFlow.length - 1) updateOrderStatus(order.id, statusFlow[idx + 1]);
  };

  const q = search.toLowerCase();
  const filtered = orders
    .filter((o) => (filter === "all" ? true : o.status === filter))
    .filter((o) => o.customerName.toLowerCase().includes(q) || o.itemName.toLowerCase().includes(q))
    .sort((a, b) => b.createdAt - a.createdAt);

  const byCustomer = filtered.reduce((acc, o) => {
    (acc[o.customerName] ||= []).push(o);
    return acc;
  }, {} as Record<string, Order[]>);

  const set = (patch: Partial<typeof blankForm>) => setForm({ ...form, ...patch });

  const field = (key: keyof typeof errors, id: string, raw: string) => ({
    id,
    "aria-invalid": shown(key, raw) ? (true as const) : undefined,
    "aria-describedby": shown(key, raw) ? `err-${id}` : undefined,
    onBlur: () => touch(key),
  });
  const err = (key: keyof typeof errors, id: string, raw: string) =>
    shown(key, raw) ? (
      <p className="field-err" id={`err-${id}`}>
        {errors[key]}
      </p>
    ) : null;

  return (
    <>
      <section className="band band--teal">
        <div className="wrap page-head">
          <h1 className="page-title">Pesanan</h1>
          <p className="lede">
            {orders.length === 0
              ? "Satu nota per pelanggan. Catat pesanan, ubah statusnya saat barang bergerak."
              : `${orders.length} pesanan dari ${new Set(orders.map((o) => o.customerName)).size} pelanggan.`}
          </p>
          <button
            type="button"
            className="btn btn--coral"
            onClick={() => setShowForm(!showForm)}
            aria-expanded={showForm}
            aria-controls="order-form"
          >
            {showForm ? <X size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            Catat pesanan
          </button>
        </div>
      </section>

      <section className="band band--paper">
        <div className="wrap">
          {showForm && (
            <form className="form form--wide" id="order-form" onSubmit={handleAdd} noValidate>
              <div className="form__grid">
                <div className="field">
                  <label className="field__label" htmlFor="customer">
                    Nama pelanggan
                  </label>
                  <input {...field("customer", "customer", form.customerName)} className="input" value={form.customerName} onChange={(e) => set({ customerName: e.target.value })} placeholder="Rani" autoComplete="off" />
                  {err("customer", "customer", form.customerName)}
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="item">
                    Nama barang
                  </label>
                  <input {...field("item", "item", form.itemName)} className="input" value={form.itemName} onChange={(e) => set({ itemName: e.target.value })} placeholder="Kamera instax mini 12" autoComplete="off" />
                  {err("item", "item", form.itemName)}
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="variant">
                    Varian
                  </label>
                  <input id="variant" className="input" value={form.variant} onChange={(e) => set({ variant: e.target.value })} placeholder="Warna atau ukuran" autoComplete="off" />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="quantity">
                    Jumlah
                  </label>
                  <input {...field("quantity", "quantity", form.quantity)} className="input" value={form.quantity} onChange={(e) => set({ quantity: e.target.value })} inputMode="numeric" />
                  {err("quantity", "quantity", form.quantity)}
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="price">
                    Harga satuan di toko
                  </label>
                  <input {...field("price", "price", form.price)} className="input" value={form.price} onChange={(e) => set({ price: e.target.value })} inputMode="decimal" placeholder="9980" />
                  {err("price", "price", form.price)}
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="currency">
                    Mata uang
                  </label>
                  <select id="currency" className="select" value={form.currency} onChange={(e) => set({ currency: e.target.value as Order["currency"] })}>
                    {Object.entries(CURRENCY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="fee">
                    Fee jastip (rupiah)
                  </label>
                  <input {...field("fee", "fee", form.jastipFee)} className="input" value={form.jastipFee} onChange={(e) => set({ jastipFee: e.target.value })} inputMode="numeric" placeholder="25000" />
                  {err("fee", "fee", form.jastipFee)}
                </div>
              </div>
              <div className="form__actions">
                <button type="submit" className="btn" disabled={!valid} aria-describedby="save-reason">
                  Simpan pesanan
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => setShowForm(false)}>
                  Batal
                </button>
              </div>
              <p className="reason" id="save-reason">
                {valid ? "Siap disimpan." : `Belum bisa disimpan. ${firstError}`}
              </p>
            </form>
          )}

          {orders.length > 0 && (
            <div className="toolbar">
              <div className="prefixed toolbar__search">
                <label className="sr-only" htmlFor="search">
                  Cari pelanggan atau barang
                </label>
                <Search size={18} aria-hidden="true" className="prefixed__icon" />
                <input id="search" className="input input--icon" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari pelanggan atau barang" autoComplete="off" />
              </div>
              <div>
                <label className="sr-only" htmlFor="filter">
                  Filter status pesanan
                </label>
                <select id="filter" className="select" value={filter} onChange={(e) => setFilter(e.target.value as Order["status"] | "all")}>
                  <option value="all">Semua status</option>
                  <option value="pending">Menunggu</option>
                  <option value="purchased">Dibeli</option>
                  <option value="delivered">Diantar</option>
                </select>
              </div>
            </div>
          )}

          {orders.length === 0 ? (
            <div className="strips">
              <article className="strip strip--sample" aria-label="Contoh nota pelanggan">
                <header className="strip__head">
                  <h2 className="strip__name">Rani</h2>
                  <span className="cart__stamp">Contoh</span>
                </header>
                <ul className="strip__lines">
                  <li className="strip__line">
                    <span className="strip__what">
                      Kamera instax mini 12 ×1
                      <span className="micro">¥9.980</span>
                    </span>
                    <span className="status" data-state="purchased">
                      Dibeli
                    </span>
                    <span className="num">{rp(1077840)}</span>
                  </li>
                  <li className="strip__line">
                    <span className="strip__what">
                      Film instax mini isi 20 ×2
                      <span className="micro">¥2.100</span>
                    </span>
                    <span className="status" data-state="pending">
                      Menunggu
                    </span>
                    <span className="num">{rp(453600)}</span>
                  </li>
                </ul>
                <div className="paper__tear" aria-hidden="true" />
                <dl className="rows">
                  <div className="rows__row">
                    <dt>Subtotal</dt>
                    <dd>{rp(1531440)}</dd>
                  </div>
                  <div className="rows__row">
                    <dt>Fee jastip</dt>
                    <dd>{rp(50000)}</dd>
                  </div>
                  <div className="rows__row rows__row--final">
                    <dt>Total</dt>
                    <dd>{rp(1581440)}</dd>
                  </div>
                </dl>
              </article>
              <div className="strips__empty">
                <p className="paper__empty-title">Belum ada pesanan.</p>
                <p>Pesanan pertama biasanya dimulai dari satu barang yang dititipkan lewat chat. Begini bentuk nota tiap pelanggan nanti.</p>
                <button type="button" className="btn" onClick={() => setShowForm(true)}>
                  Catat pesanan
                </button>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="strips__empty">
              <p className="paper__empty-title">Tidak ada yang cocok.</p>
              <p>Coba kata lain, atau ubah filter status.</p>
            </div>
          ) : (
            <>
              <p className="hint">Tekan tombol status di tiap baris untuk memindahkan barang ke tahap berikutnya.</p>
              <div className="strips">
                {Object.entries(byCustomer).map(([name, items]) => {
                  const sub = items.reduce((s, o) => s + orderIDR(o), 0);
                  const fees = items.reduce((s, o) => s + o.jastipFee, 0);
                  return (
                    <article key={name} className="strip" aria-label={`Nota ${name}`}>
                      <header className="strip__head">
                        <h2 className="strip__name">{name}</h2>
                        <span className="micro">{items.length} barang</span>
                      </header>
                      <ul className="strip__lines">
                        {items.map((o) => {
                          const next = statusFlow[statusFlow.indexOf(o.status) + 1];
                          return (
                            <li key={o.id} className="strip__line">
                              <span className="strip__what">
                                {o.itemName}
                                {o.variant ? `, ${o.variant}` : ""} ×{o.quantity}
                                <span className="micro">
                                  {o.price.toLocaleString("id-ID")} {o.currency}
                                </span>
                              </span>
                              {next ? (
                                <button
                                  type="button"
                                  className="chip"
                                  data-state={o.status}
                                  onClick={() => advance(o)}
                                  aria-label={`${o.itemName} untuk ${name}: ${statusLabel[o.status]}. Ubah ke ${statusLabel[next]}`}
                                >
                                  {statusLabel[o.status]}
                                  <ChevronRight size={16} aria-hidden="true" />
                                </button>
                              ) : (
                                <span className="status" data-state={o.status}>
                                  {statusLabel[o.status]}
                                </span>
                              )}
                              <span className="num">{rp(orderIDR(o))}</span>
                              <ConfirmButton
                                className="destroy--icon"
                                label={`Hapus ${o.itemName} untuk ${name}`}
                                onConfirm={() => removeOrder(o.id)}
                              >
                                <X size={18} aria-hidden="true" />
                              </ConfirmButton>
                            </li>
                          );
                        })}
                      </ul>
                      <div className="paper__tear" aria-hidden="true" />
                      <dl className="rows">
                        <div className="rows__row">
                          <dt>Subtotal</dt>
                          <dd>{rp(sub)}</dd>
                        </div>
                        <div className="rows__row">
                          <dt>Fee jastip</dt>
                          <dd>{rp(fees)}</dd>
                        </div>
                        <div className="rows__row rows__row--final">
                          <dt>Total</dt>
                          <dd>{rp(sub + fees)}</dd>
                        </div>
                      </dl>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
