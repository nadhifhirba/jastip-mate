import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CartReceipt } from "@/components/cart-receipt";
import { StartLink } from "@/components/start-link";

const tools = [
  {
    href: "/calculator",
    name: "Kalkulator bea cukai",
    desc: "Batas $500 per penumpang, lalu bea masuk, PPN, dan PPh dari selisihnya.",
  },
  {
    href: "/orders",
    name: "Pesanan",
    desc: "Satu nota per pelanggan, status dari pending sampai diantar.",
  },
  {
    href: "/margin",
    name: "Margin",
    desc: "Tentukan untung, dapatkan harga jual yang harus Anda kirim.",
  },
  {
    href: "/summary",
    name: "Ringkasan",
    desc: "Rekap per pelanggan, salin ke WhatsApp sekali tekan.",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero__copy">
          <h1 className="display">Hitung titipan dari Jepang sebelum barangnya mendarat.</h1>
          <p className="lede">Isi harga yen dari struk. Kurs, ongkir, dan bea masuk ikut dihitung.</p>
          <div className="hero__actions">
            <StartLink />
            <Link href="/orders" className="link-strong">
              Buka pesanan
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <dl className="facts">
            <div>
              <dt>Batas bebas bea</dt>
              <dd>$500 = Rp 8.100.000</dd>
            </div>
            <div>
              <dt>Di atas batas</dt>
              <dd>Bea masuk 10%, PPN 11%, PPh 7,5% atau 10%</dd>
            </div>
            <div>
              <dt>Data Anda</dt>
              <dd>Tinggal di browser, tanpa akun</dd>
            </div>
          </dl>
        </div>

        <CartReceipt />
      </section>

      <section className="section">
        <h2 className="section-title">Empat alat untuk jastiper</h2>
        <ul className="ledger">
          {tools.map((tool) => (
            <li key={tool.href}>
              <Link href={tool.href} className="ledger__row">
                <span className="ledger__name">{tool.name}</span>
                <span className="ledger__desc">{tool.desc}</span>
                <ArrowRight size={20} aria-hidden="true" className="ledger__arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section section--cta">
        <p className="cta-line">Titipan berikutnya sudah di tangan?</p>
        <StartLink />
      </section>
    </>
  );
}
