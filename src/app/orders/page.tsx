"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { ChevronRight, Plus, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Order } from "@/lib/store";
import { CURRENCY_LABELS, orderIDR } from "@/lib/tax";

const statusLabel: Record<Order["status"], string> = {
  pending: "Pending",
  purchased: "Dibeli",
  delivered: "Diantar",
};

const statusFlow: Order["status"][] = ["pending", "purchased", "delivered"];

const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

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
  const [error, setError] = useState("");
  const [form, setForm] = useState(blankForm);

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!form.customerName || !form.itemName || !form.price) {
      setError("Nama pelanggan, barang, dan harga harus diisi.");
      return;
    }
    addOrder({
      id: "",
      customerName: form.customerName,
      itemName: form.itemName,
      variant: form.variant,
      quantity: Number(form.quantity) || 1,
      price: Number(form.price),
      currency: form.currency,
      jastipFee: Number(form.jastipFee) || 0,
      status: "pending",
      createdAt: Date.now(),
    });
    setForm(blankForm);
    setShowForm(false);
    setError("");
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

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">Pesanan</h1>
        <p className="lede">
          {orders.length === 0
            ? "Satu nota per pelanggan. Catat pesanan, ubah statusnya saat barang bergerak."
            : `${orders.length} pesanan dari ${new Set(orders.map((o) => o.customerName)).size} pelanggan.`}
        </p>
      </div>

      <button
        type="button"
        className={showForm ? "btn btn--ghost" : "btn"}
        onClick={() => setShowForm(!showForm)}
        aria-expanded={showForm}
        aria-controls="order-form"
      >
        <Plus size={18} aria-hidden="true" />
        {showForm ? "Tutup formulir" : "Pesanan baru"}
      </button>

      {showForm && (
        <form className="form form--wide" id="order-form" onSubmit={handleAdd}>
          <div className="form__grid">
            <div className="field">
              <label className="field__label" htmlFor="customer">
                Nama pelanggan
              </label>
              <input id="customer" className="input" value={form.customerName} onChange={(e) => set({ customerName: e.target.value })} placeholder="Rani" autoComplete="off" />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="item">
                Nama barang
              </label>
              <input id="item" className="input" value={form.itemName} onChange={(e) => set({ itemName: e.target.value })} placeholder="Kamera instax mini 12" autoComplete="off" />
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
              <input id="quantity" className="input" value={form.quantity} onChange={(e) => set({ quantity: e.target.value })} type="number" inputMode="numeric" min="1" />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="price">
                Harga satuan di toko
              </label>
              <input id="price" className="input" value={form.price} onChange={(e) => set({ price: e.target.value })} type="number" inputMode="decimal" min="0" step="any" placeholder="9980" />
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
              <input id="fee" className="input" value={form.jastipFee} onChange={(e) => set({ jastipFee: e.target.value })} type="number" inputMode="numeric" min="0" placeholder="25000" />
            </div>
          </div>
          {error && (
            <p className="form__error" role="alert">
              {error}
            </p>
          )}
          <div className="form__actions">
            <button type="submit" className="btn">
              Simpan pesanan
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setShowForm(false)}>
              Batal
            </button>
          </div>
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
              <option value="pending">Pending</option>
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
                <span className="chip" data-state="purchased">
                  Dibeli
                </span>
                <span className="num">Rp 1.077.840</span>
              </li>
              <li className="strip__line">
                <span className="strip__what">
                  Film instax mini isi 20 ×2
                  <span className="micro">¥1.480</span>
                </span>
                <span className="chip" data-state="pending">
                  Pending
                </span>
                <span className="num">Rp 319.680</span>
              </li>
            </ul>
            <div className="paper__tear" aria-hidden="true" />
            <dl className="rows">
              <div className="rows__row">
                <dt>Subtotal</dt>
                <dd>Rp 1.397.520</dd>
              </div>
              <div className="rows__row">
                <dt>Fee jastip</dt>
                <dd>Rp 50.000</dd>
              </div>
              <div className="rows__row rows__row--final">
                <dt>Total</dt>
                <dd>Rp 1.447.520</dd>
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
          <p className="hint">Tekan label status di tiap baris untuk memindahkan barang ke tahap berikutnya.</p>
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
                              className="chip chip--action"
                              data-state={o.status}
                              onClick={() => advance(o)}
                              aria-label={`${o.itemName} untuk ${name}: ${statusLabel[o.status]}. Ubah ke ${statusLabel[next]}`}
                            >
                              {statusLabel[o.status]}
                              <ChevronRight size={16} aria-hidden="true" />
                            </button>
                          ) : (
                            <span className="chip" data-state={o.status}>
                              {statusLabel[o.status]}
                            </span>
                          )}
                          <span className="num">{rp(orderIDR(o))}</span>
                          <button type="button" className="icon-btn" onClick={() => removeOrder(o.id)} aria-label={`Hapus ${o.itemName} untuk ${name}`}>
                            <X size={18} aria-hidden="true" />
                          </button>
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
  );
}
