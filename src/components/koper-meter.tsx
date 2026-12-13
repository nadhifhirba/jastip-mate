import type { ReactNode } from "react";
import { DUTY_FREE_USD } from "@/lib/tax";
import { rp, usd } from "@/lib/fmt";

type Duty = { totalUSD: number; taxIDR: number; exceeds: boolean; shares: Map<string, number> };

export function KoperMeter({ duty, children }: { duty: Duty; children?: ReactNode }) {
  return (
    <section className="koper" aria-labelledby="koper-title">
      <div className="koper__head">
        <h2 className="koper__title" id="koper-title">
          Koper pulang
        </h2>
        <p className="koper__sum">
          {usd(duty.totalUSD)} dari batas {usd(DUTY_FREE_USD)}
        </p>
      </div>
      <div
        className="meter"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={DUTY_FREE_USD}
        aria-valuenow={Math.round(duty.totalUSD)}
        aria-label="Nilai barang di koper terhadap batas bebas bea"
      >
        <div
          className={duty.exceeds ? "meter__fill meter__fill--over" : "meter__fill"}
          style={{ width: `${Math.min(100, (duty.totalUSD / DUTY_FREE_USD) * 100)}%` }}
        />
      </div>
      <p className="koper__note">
        {duty.exceeds
          ? `Lewat ${usd(duty.totalUSD - DUTY_FREE_USD)}. Perkiraan bea masuk, PPN, dan PPh ${rp(duty.taxIDR)}, dibagi ke ${duty.shares.size} pelanggan sesuai nilai barangnya dan sudah masuk ke tiap nota.`
          : `Sisa ${usd(DUTY_FREE_USD - duty.totalUSD)} sebelum kena bea. Selama di bawah batas, nota tidak memuat bea cukai.`}
      </p>
      {children}
    </section>
  );
}
