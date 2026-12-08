import Link from "next/link";
import type { CSSProperties } from "react";

const tools = [
  {
    href: "/calculator",
    name: "Kalkulator bea cukai",
    desc: "Batas $500, bea masuk, PPN, dan PPh.",
    meta: "PMK 34/2025",
  },
  {
    href: "/orders",
    name: "Pesanan",
    desc: "Catat pesanan pelanggan, ubah statusnya.",
    meta: "Data lokal",
  },
  {
    href: "/margin",
    name: "Margin",
    desc: "Hitung harga jual dari target untung.",
    meta: "Hitung mundur",
  },
  {
    href: "/summary",
    name: "Ringkasan",
    desc: "Rekap per pelanggan, siap dikirim.",
    meta: "Salin teks",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero__grid">
          <div className="hero__copy">
            <h1 className="display rise" style={{ "--i": 0 } as CSSProperties}>
              Struk toko Jepang, harga rupiah.
            </h1>
            <p className="lede rise" style={{ "--i": 1, marginTop: "var(--space-lg)" } as CSSProperties}>
              Hitung bea cukai, fee, dan margin jastip dari satu nota.
            </p>
            <div className="hero__actions rise" style={{ "--i": 2 } as CSSProperties}>
              <Link href="/calculator" className="btn">
                Mulai hitung
              </Link>
              <Link href="/orders" className="link-quiet">
                Buka pesanan
              </Link>
            </div>
          </div>

          <figure
            className="receipt receipt--tilt settle"
            style={{ "--i": 1 } as CSSProperties}
            aria-label="Contoh struk Toko Don Quijote: dua barang, total Rp 240.000"
          >
            <div className="receipt__head">
              <p className="receipt__store">Toko Don Quijote</p>
              <p className="receipt__meta">
                Shibuya, Tokyo
                <br />
                03 Des 2026, 14:32
              </p>
            </div>

            <hr className="receipt__rule" />

            <ul className="receipt__items">
              <li className="receipt__item">
                <span className="receipt__item-name">Kamera instax mini 12</span>
                <span className="receipt__qty">1</span>
                <span className="num">¥1.480</span>
              </li>
              <li className="receipt__item">
                <span className="receipt__item-name">Film pack 20 lembar</span>
                <span className="receipt__qty">1</span>
                <span className="num">¥620</span>
              </li>
            </ul>

            <hr className="receipt__rule" />

            <div>
              <p className="receipt__row">
                <span>Subtotal</span>
                <span className="num">¥2.100</span>
              </p>
              <p className="receipt__row">
                <span>Kurs yen</span>
                <span className="num">97</span>
              </p>
              <p className="receipt__row">
                <span>Ongkir</span>
                <span className="num">Rp 35.000</span>
              </p>
            </div>

            <p className="receipt__total">
              <span>Total</span>
              <span className="num mark">Rp 240.000</span>
            </p>

            <p className="hand receipt__note">dibulatkan ke atas</p>

            <p className="receipt__foot">
              <span>Nota 0412</span>
              <span>Terima kasih</span>
            </p>
          </figure>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Empat alat, satu nota</h2>
        <ul className="ledger">
          {tools.map((tool) => (
            <li key={tool.href}>
              <Link href={tool.href} className="ledger__row">
                <span className="ledger__name">{tool.name}</span>
                <span className="ledger__desc">{tool.desc}</span>
                <span className="ledger__meta">{tool.meta}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section section--tight">
        <div className="totals">
          <div className="totals__lines">
            <p className="totals__row">
              <span>Subtotal</span>
              <strong className="num">4 alat</strong>
            </p>
            <p className="totals__row">
              <span>Biaya server</span>
              <strong className="num">Rp 0</strong>
            </p>
            <p className="hand totals__hand">buat jastiper, bukan buat dijual</p>
          </div>
          <p className="totals__sum">
            <span>Total</span>
            <span className="num mark">Gratis</span>
          </p>
        </div>
      </section>
    </>
  );
}
