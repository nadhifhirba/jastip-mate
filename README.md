# Jastip Mate

Four small tools for Indonesian personal shoppers (jastiper), in one dashboard: import duty,
order tracking, margin, and a shareable trip summary.

## What it does

- **Kalkulator Bea Cukai** — adds items in JPY/USD/IDR, converts to USD, tracks the $500 tax-free
  ceiling, then estimates import duty, PPN, and PPh (7.5% with NPWP, 10% without).
- **Manajer Pesanan** — per-customer orders with status Pending → Dibeli → Diantar, search, filter.
- **Kalkulator Margin** — works backwards from target profit plus platform fee to a final price.
- **Ringkasan Perjalanan** — groups orders per customer and copies a plain-text summary for WhatsApp.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production check: `npm run build`.

## Status

Client-side only, no account and no server. Orders and tax items live in a Zustand store and reset on
reload. Tax rates follow PMK 34/2025 as implemented in `src/lib/tax.ts`: 10% duty above the $500
ceiling, 11% PPN, 7.5%/10% PPh. The summary copy action uses `navigator.clipboard`, which needs
localhost or https.

Stack: Next.js 16 (App Router), React 19, Tailwind 4, Zustand, lucide-react.
