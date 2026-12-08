"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Plus, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Order } from "@/lib/store";
import { CURRENCY_LABELS } from "@/lib/tax";

const statusLabel: Record<Order["status"], string> = {
  pending: "Pending",
  purchased: "Dibeli",
  delivered: "Diantar",
};

const statusFlow: Order["status"][] = ["pending", "purchased", "delivered"];

export default function OrdersPage() {
  const { orders, addOrder, updateOrderStatus, removeOrder } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Order["status"] | "all">("all");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customerName: "",
    itemName: "",
    variant: "",
    quantity: "1",
    price: "",
    currency: "JPY" as Order["currency"],
    jastipFee: "",
  });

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
    setForm({
      customerName: "",
      itemName: "",
      variant: "",
      quantity: "1",
      price: "",
      currency: "JPY",
      jastipFee: "",
    });
    setShowForm(false);
    setError("");
  };

  const toggleStatus = (order: Order) => {
    const idx = statusFlow.indexOf(order.status);
    if (idx < statusFlow.length - 1) updateOrderStatus(order.id, statusFlow[idx + 1]);
  };

  const filtered = orders
    .filter((o) => (filter === "all" ? true : o.status === filter))
    .filter(
      (o) =>
        o.customerName.toLowerCase().includes(search.toLowerCase()) ||
        o.itemName.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-head__row page-head__row--tight">
          <h1 className="page-title">Pesanan</h1>
          <p className="page-head__count num">
            {orders.length === 0 ? "Belum ada pesanan" : `${orders.length} pesanan tercatat`}
          </p>
        </div>
        <p className="lede">Catat pesanan pelanggan, ubah statusnya saat barang bergerak.</p>
      </div>

      <div className="page-head__row" style={{ marginBottom: "var(--space-lg)" }}>
        <button
          type="button"
          className={showForm ? "btn btn--ghost" : "btn"}
          onClick={() => setShowForm(!showForm)}
          aria-expanded={showForm}
          aria-controls="order-form"
        >
          <Plus size={16} aria-hidden="true" />
          {showForm ? "Tutup formulir" : "Pesanan baru"}
        </button>
      </div>

      {showForm && (
        <form className="form" id="order-form" onSubmit={handleAdd} style={{ marginBottom: "var(--space-lg)" }}>
          <div className="form__grid">
            <div className="field">
              <label className="field__label" htmlFor="customer">
                Nama pelanggan
              </label>
              <input
                id="customer"
                className="input"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="Rani"
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="item">
                Nama barang
              </label>
              <input
                id="item"
                className="input"
                value={form.itemName}
                onChange={(e) => setForm({ ...form, itemName: e.target.value })}
                placeholder="Kamera instax mini 12"
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="variant">
                Varian
              </label>
              <input
                id="variant"
                className="input"
                value={form.variant}
                onChange={(e) => setForm({ ...form, variant: e.target.value })}
                placeholder="Warna atau ukuran"
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="quantity">
                Jumlah
              </label>
              <input
                id="quantity"
                className="input"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                type="number"
                inputMode="numeric"
                min="1"
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="price">
                Harga di toko
              </label>
              <input
                id="price"
                className="input"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="1480"
              />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="currency">
                Mata uang
              </label>
              <div className="select-wrap">
                <select
                  id="currency"
                  className="select"
                  value={form.currency}
                  onChange={(e) =>
                    setForm({ ...form, currency: e.target.value as Order["currency"] })
                  }
                >
                  {Object.entries(CURRENCY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <span className="select-wrap__mark" aria-hidden="true" />
              </div>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="fee">
                Fee jastip (rupiah)
              </label>
              <input
                id="fee"
                className="input"
                value={form.jastipFee}
                onChange={(e) => setForm({ ...form, jastipFee: e.target.value })}
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="25000"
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
              Simpan pesanan
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setShowForm(false)}>
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="toolbar">
        <div className="toolbar__search">
          <label className="sr-only" htmlFor="search">
            Cari pelanggan atau barang
          </label>
          <div className="select-wrap">
            <Search
              size={16}
              aria-hidden="true"
              style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              id="search"
              className="input"
              style={{ paddingLeft: "var(--space-xl)" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pelanggan atau barang"
              autoComplete="off"
            />
          </div>
        </div>
        <div className="select-wrap" style={{ minWidth: "11rem" }}>
          <label className="sr-only" htmlFor="filter">
            Filter status pesanan
          </label>
          <select
            id="filter"
            className="select"
            value={filter}
            onChange={(e) => setFilter(e.target.value as Order["status"] | "all")}
          >
            <option value="all">Semua status</option>
            <option value="pending">Pending</option>
            <option value="purchased">Dibeli</option>
            <option value="delivered">Diantar</option>
          </select>
          <span className="select-wrap__mark" aria-hidden="true" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <p className="empty__title">
            {orders.length === 0 ? "Belum ada pesanan." : "Tidak ada yang cocok."}
          </p>
          <p className="empty__line">
            {orders.length === 0
              ? "Pesanan pertama biasanya dimulai dari satu barang yang dititipkan lewat chat."
              : "Coba kata lain, atau ubah filter status di atas."}
          </p>
          {orders.length === 0 && (
            <button type="button" className="btn btn--ghost" onClick={() => setShowForm(true)}>
              Catat pesanan
            </button>
          )}
        </div>
      ) : (
        <>
          <ul className="orders">
            {filtered.map((order) => {
              const nextIndex = statusFlow.indexOf(order.status) + 1;
              const isLast = nextIndex >= statusFlow.length;
              return (
                <li key={order.id} className="order">
                  <div className="order__who">
                    <p className="order__name">{order.customerName}</p>
                    <p className="order__what">
                      {order.itemName}
                      {order.variant ? `, ${order.variant}` : ""} ×{order.quantity}
                    </p>
                  </div>
                  <p className="order__money num">
                    {order.price.toLocaleString("id-ID")} {order.currency}
                    {order.jastipFee > 0 && (
                      <span className="order__what" style={{ display: "block" }}>
                        fee Rp {order.jastipFee.toLocaleString("id-ID")}
                      </span>
                    )}
                  </p>
                  <button
                    type="button"
                    className="order__status"
                    data-state={order.status}
                    onClick={() => toggleStatus(order)}
                    disabled={isLast}
                    aria-label={
                      isLast
                        ? `Pesanan ${order.customerName} sudah diantar`
                        : `Ubah status pesanan ${order.customerName} menjadi ${statusLabel[statusFlow[nextIndex]]}`
                    }
                  >
                    {statusLabel[order.status]}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeOrder(order.id)}
                    aria-label={`Hapus pesanan ${order.customerName}`}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="hint" style={{ marginTop: "var(--space-sm)" }}>
            Klik label status untuk memindahkan pesanan: Pending, Dibeli, Diantar.
          </p>
        </>
      )}
    </div>
  );
}
