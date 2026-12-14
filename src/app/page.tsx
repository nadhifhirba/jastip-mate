import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CartReceipt } from "@/components/cart-receipt";
import { StartLink } from "@/components/start-link";

export default function Home() {
  return (
    <>
      <section className="band band--paper hero">
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <h1 className="hero__title">
              Hitung titipan dari Jepang sebelum barangnya mendarat<span className="dot" aria-hidden="true" />
            </h1>
            <p className="lede">
              Ubah harga yen di nota, rupiah dan bea masuknya ikut berubah. Batas bebas bea US$500 per penumpang.
            </p>
            <div className="hero__actions">
              <StartLink />
              <Link href="/orders" className="link-strong">
                Buka pesanan
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <picture className="hero__art">
              <source media="(max-width: 1023px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
              <img
                src="/hero-1600.webp"
                srcSet="/hero-800.webp 800w, /hero-1600.webp 1600w"
                sizes="(min-width: 1024px) 40vw, 1px"
                width={1600}
                height={900}
                alt="Koper terbuka penuh baju bertanda harga, di sebelahnya kalkulator dan timbangan."
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <div className="hero__nota disc">
            <CartReceipt />
          </div>
        </div>
      </section>

      <section className="band band--teal stage">
        <div className="wrap">
          <dl className="facts">
            <div>
              <dt>Batas bebas bea</dt>
              <dd>US$500 = Rp&nbsp;8.100.000</dd>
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
