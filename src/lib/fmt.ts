export const NBSP = "\u00A0";

export const rp = (n: number) => `Rp${NBSP}${n.toLocaleString("id-ID")}`;

export const usd = (n: number) =>
  `$${NBSP}${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export interface AmountRule {
  label: string;
  max: number;
  integer?: boolean;
  positive?: boolean;
  optional?: boolean;
}

export interface Parsed {
  value: number;
  error: string;
}

export function parseAmount(raw: string, rule: AmountRule): Parsed {
  const text = raw.trim();
  if (text === "") {
    return rule.optional ? { value: 0, error: "" } : { value: 0, error: `Isi ${rule.label}.` };
  }
  if (text.startsWith("-")) return { value: 0, error: `${cap(rule.label)} tidak boleh negatif.` };
  if (!/^[\d.,]+$/.test(text)) {
    return { value: 0, error: `${cap(rule.label)}: hanya angka, tanpa huruf atau simbol.` };
  }
  let clean = text;
  if (rule.integer) {
    clean = text.replace(/[.,]/g, "");
  } else {
    if (/^\d{1,3}(\.\d{3})+$/.test(text)) clean = text.replace(/\./g, "");
    clean = clean.replace(",", ".");
  }
  const value = Number(clean);
  if (!Number.isFinite(value)) return { value: 0, error: `${cap(rule.label)}: format angka salah.` };
  if (rule.positive && value <= 0) return { value: 0, error: `${cap(rule.label)} harus lebih dari 0.` };
  if (value > rule.max) {
    return { value: 0, error: `${cap(rule.label)} terlalu besar, maksimal ${rule.max.toLocaleString("id-ID")}.` };
  }
  return { value, error: "" };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
