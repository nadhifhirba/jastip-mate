import type { Order, TaxItem } from "./store";

const EXCHANGE: Record<TaxItem["currency"], number> = {
  JPY: 108 / 16200,
  KRW: 0.00075,
  THB: 0.028,
  SGD: 0.74,
  USD: 1,
  MYR: 0.21,
};

export const USD_TO_IDR = 16200;
export const DUTY_FREE_USD = 500;

export const CURRENCY_LABELS: Record<TaxItem["currency"], string> = {
  JPY: "¥ Yen Jepang",
  KRW: "₩ Won Korea",
  THB: "฿ Baht Thailand",
  SGD: "S$ Dolar Singapura",
  USD: "US$ Dolar AS",
  MYR: "RM Ringgit Malaysia",
};

export const CURRENCY_SYMBOL: Record<TaxItem["currency"], string> = {
  JPY: "¥",
  KRW: "₩",
  THB: "฿",
  SGD: "S$",
  USD: "US$",
  MYR: "RM",
};

export const foreign = (price: number, currency: TaxItem["currency"]) =>
  `${CURRENCY_SYMBOL[currency]}${price.toLocaleString("id-ID")}`;

export function toUSD(price: number, currency: TaxItem["currency"]) {
  return price * EXCHANGE[currency];
}

export function toIDR(price: number, currency: TaxItem["currency"]) {
  return Math.round(toUSD(price, currency) * USD_TO_IDR);
}

export function totalUSD(items: TaxItem[]) {
  return items.reduce((sum, i) => sum + toUSD(i.price, i.currency), 0);
}

export function calculateTax(items: TaxItem[], hasNpwp: boolean) {
  return taxFromUSD(totalUSD(items), hasNpwp);
}

export function orderIDR(o: Order) {
  return toIDR(o.price * o.quantity, o.currency);
}

export function taxFromUSD(total: number, hasNpwp: boolean) {
  if (total <= 500) return { exceeds: false, totalUSD: total, taxIDR: 0, duty: 0, ppn: 0, pph: 0 };

  const excess = total - 500;
  const duty = excess * 0.1;
  const ppn = (excess + duty) * 0.11;
  const pphRate = hasNpwp ? 0.075 : 0.1;
  const pph = (excess + duty) * pphRate;
  const taxIDR = Math.round((duty + ppn + pph) * USD_TO_IDR);

  return {
    exceeds: true,
    totalUSD: Math.round(total * 100) / 100,
    taxIDR,
    duty: Math.round(duty * 100) / 100,
    ppn: Math.round(ppn * 100) / 100,
    pph: Math.round(pph * 100) / 100,
  };
}

export function progressPercent(items: TaxItem[]) {
  return Math.min(100, Math.round((totalUSD(items) / 500) * 100));
}

export function dutyShares(orders: Order[], hasNpwp: boolean) {
  const byCustomer = new Map<string, number>();
  for (const o of orders) {
    byCustomer.set(o.customerName, (byCustomer.get(o.customerName) ?? 0) + toUSD(o.price * o.quantity, o.currency));
  }
  const total = [...byCustomer.values()].reduce((sum, value) => sum + value, 0);
  const tax = taxFromUSD(total, hasNpwp);
  const shares = new Map<string, number>();
  if (tax.exceeds && total > 0) {
    const names = [...byCustomer.keys()];
    let given = 0;
    names.forEach((name, index) => {
      const part =
        index === names.length - 1
          ? tax.taxIDR - given
          : Math.round((tax.taxIDR * (byCustomer.get(name) ?? 0)) / total / 100) * 100;
      given += part;
      shares.set(name, part);
    });
  }
  return { totalUSD: total, taxIDR: tax.taxIDR, exceeds: tax.exceeds, shares };
}

export const roundNota = (exact: number) => Math.ceil(exact / 1000) * 1000;
