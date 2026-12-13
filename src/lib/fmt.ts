export const NBSP = "\u00A0";

export const rp = (n: number) => `Rp${NBSP}${n.toLocaleString("id-ID")}`;

export const usd = (n: number) =>
  `US$${NBSP}${n.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const GROUPED_INT = /^\d{1,3}(\.\d{3})+$/;
const GROUPED_DEC = /^\d{1,3}(\.\d{3})+(,\d*)?$/;

function oddlyGrouped(text: string, decimal: boolean): boolean {
  const commas = text.split(",").length - 1;
  if (commas > (decimal ? 1 : 0)) return true;
  const comma = text.indexOf(",");
  const whole = comma >= 0 ? text.slice(0, comma) : text;
  if (comma >= 0 && text.slice(comma).includes(".")) return true;
  const groups = whole.split(".");
  return groups.slice(1).some((g) => g.length < 3 || g.length > 4);
}

export function typeAmount(raw: string, decimal = false, prev = ""): string {
  const text = raw.trim();
  if (text === "") return "";
  if (!/^[\d.,]+$/.test(text)) return raw;
  const deleting = prev !== "" && text.length < prev.length && !oddlyGrouped(prev, decimal);
  if (!deleting && oddlyGrouped(text, decimal)) return raw;
  const comma = decimal ? text.lastIndexOf(",") : -1;
  const whole = (comma >= 0 ? text.slice(0, comma) : text).replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12);
  const grouped = whole === "" ? "0" : Number(whole).toLocaleString("id-ID");
  if (comma < 0) return whole === "" ? "" : grouped;
  return `${grouped},${text.slice(comma + 1).replace(/\D/g, "").slice(0, 2)}`;
}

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
  if (rule.integer && (text.includes(",") || (text.includes(".") && !GROUPED_INT.test(text)))) {
    return { value: 0, error: `${cap(rule.label)}: format angka salah. Tulis angka bulat tanpa koma.` };
  }
  if (!rule.integer && (text.split(",").length > 2 || (text.includes(".") && !GROUPED_DEC.test(text)))) {
    return { value: 0, error: `${cap(rule.label)}: format angka salah. Titik untuk ribuan (12.500), koma untuk sen (12,50).` };
  }
  let clean = text;
  if (rule.integer) {
    clean = text.replace(/[.,]/g, "");
  } else {
    if (/^\d{1,3}(\.\d{3})+(,\d*)?$/.test(text)) clean = text.replace(/\./g, "");
    clean = clean.replace(",", ".");
    if (clean.endsWith(".")) clean = clean.slice(0, -1);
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
