# Titip

The shopping cart is a receipt: type yen prices from a Japanese store and get the rupiah total, with duty once the cart passes $500.

![Titip home page](public/readme/hero.png)

## What it does

- **Kalkulator bea cukai** adds items in yen, won, baht, SGD, USD or ringgit, converts to USD, tracks the $500 tax-free ceiling, then estimates import duty, PPN and PPh (7,5% with NPWP, 10% without).
- **Pesanan** keeps each customer's order with status Pending, Dibeli, Diantar, plus search and a status filter.
- **Margin** works backwards from a target profit and the platform fee to a final selling price.
- **Ringkasan** groups orders per customer and copies a plain-text recap for WhatsApp.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production check: `npm run build`.

## Notes

Client-side only: no account, no server. Items and orders live in a Zustand store in the browser, so they
reset when the store is cleared. Tax follows PMK 34/2025 as implemented in `src/lib/tax.ts`. The summary
copy needs `navigator.clipboard`, which works on localhost and https.

Stack: Next.js 16 (App Router), React 19, Tailwind 4, Zustand, lucide-react. Type is M PLUS Rounded 1c (display) and
Zen Kaku Gothic New (text); palette is deep teal and coral on white.
