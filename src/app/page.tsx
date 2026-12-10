import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CartReceipt } from "@/components/cart-receipt";
import { StartLink } from "@/components/start-link";

export default function Home() {
  return (
    <>
      <section className="band band--paper hero">
        <div className="wrap">
          <h1 className="mega" aria-label="Titip">
            <span aria-hidden="true">
              Tit<span className="mega__i">ı</span>p
            </span>
          </h1>
          <div className="hero__row">
            <p className="lede">
              Hitung titipan dari Jepang sebelum barangnya mendarat.
            </p>
            <div className="hero__actions">
              <StartLink />
              <Link href="/orders" className="link-strong">
                Buka pesanan
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band band--teal stage">
        <div className="wrap stage__inner">
          <h2 className="stage__title">Ubah angkanya, nota ikut berubah.</h2>
          <div className="stage__disc">
            <CartReceipt />
          </div>
          <dl className="facts">
            <div>
              <dt>Batas bebas bea</dt>
              <dd>$500 = Rp&nbsp;8.100.000</dd>
            </div>
            <div>
              <dt>Di atas batas</dt>
              <dd>Bea masuk 10%, PPN 11%, PPh 7,5% atau&nbsp;10%</dd>
            </div>
            <div>
              <dt>Data Anda</dt>
              <dd>Tinggal di browser, tanpa&nbsp;akun</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
