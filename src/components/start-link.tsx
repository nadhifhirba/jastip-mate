"use client";

import { focusCart } from "@/components/cart-receipt";

export function StartLink() {
  return (
    <a
      href="#nota"
      className="btn"
      onClick={() => {
        setTimeout(focusCart, 0);
      }}
    >
      Mulai hitung
    </a>
  );
}
