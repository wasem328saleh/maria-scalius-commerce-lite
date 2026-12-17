import { formatCheckoutLanguageText } from "@scalius/shared/checkout-language-format";
import { formatOrderNumber } from "@scalius/shared/order-utils";
import { formatBdMobile } from "@scalius/shared/phone-input";
import { textDirection } from "@scalius/shared/locale-format";
import { ltr } from "@/lib/bidi";
import { formatCount, formatPageNumber, pageLanguage } from "@/lib/store-time-zone";

/**
 * A catalogue template filled for the page: `{name}` placeholders take their
 * values, and a number is written in the page's digits (Bangla on a Bangla
 * page, "১টি কিনলে"), never as `String(n)`. Every storefront template is
 * filled through here (scripts/check-source-policies.mjs).
 *
 * On a right-to-left page a value that must read left-to-right (a price
 * "৳1,200", a percentage "15%", an order number "#1105", a phone with a
 * "+") is isolated as one run, together with the sign, "#" or "%" the
 * template puts beside it: in Arabic text digits lose their number type, so
 * "ابتداءً من ৳2,450" otherwise reads "2,450৳" and "−{amount}" reads
 * "৳500−" (lib/bidi.ts).
 */
const RTL_MONEY = /[৳$€£¥₹]/;
const RTL_PERCENT = /^[−+-]?[0-9٠-٩][0-9٠-٩,.٫٬]*%$/;
const RTL_NUMBER = /^[−+-]?[0-9٠-٩][0-9٠-٩,.٫٬]*$/;
const RTL_SIGNED = /^[−+-][0-9٠-٩]/;
const RTL_HASHED = /^#/;
// A placeholder with the sign, "#" or "%" the template glued to it: "−{amount}",
// "#{orderId}", "+{price}", "{percent}%". The affix joins the isolated run so
// the sign stays on the value's left.
const RTL_PLACEHOLDER = /([−+#-])?\{([a-zA-Z][a-zA-Z0-9]*)\}(%)?/g;

/** The value as an isolated left-to-right run when it has to read so inside right-to-left text. */
function rtlValue(value: string): string {
  if (!value || value.includes("\u2066")) return value;
  return RTL_MONEY.test(value) || RTL_PERCENT.test(value) || RTL_SIGNED.test(value) || RTL_HASHED.test(value)
    ? ltr(value)
    : value;
}

export function checkoutText(template: string, values: Readonly<Record<string, string | number>>): string {
  const rtl = textDirection(pageLanguage()) === "rtl";
  const filled: Record<string, string> = {};
  for (const [key, value] of Object.entries(values)) filled[key] = typeof value === "number" ? formatCount(value) : value;
  if (!rtl) return formatCheckoutLanguageText(template, filled);
  return template.replace(RTL_PLACEHOLDER, (match, prefix: string | undefined, key: string, suffix: string | undefined) => {
    if (!Object.prototype.hasOwnProperty.call(filled, key)) return match;
    const value = filled[key];
    if (value.includes("\u2066")) return `${prefix ?? ""}${value}${suffix ?? ""}`;
    const isNumber = RTL_NUMBER.test(value);
    const isMoney = RTL_MONEY.test(value);
    const joinPrefix = prefix !== undefined
      && (prefix === "#" || ((isNumber || isMoney) && (prefix === "−" || prefix === "-" || prefix === "+")));
    const joinSuffix = suffix === "%" && isNumber;
    if (joinPrefix) return ltr(`${prefix}${value}${joinSuffix ? "%" : ""}`);
    if (joinSuffix) return ltr(`${value}%`);
    return `${prefix ?? ""}${rtlValue(value)}${suffix ?? ""}`;
  });
}

/**
 * An identifier or a number written as text (an order number "#1105", a
 * phone number) in the page's digits: each Latin digit becomes the page's
 * own (Bangla on a Bangla page); everything else stays as it is. Links keep
 * the Latin text (`tel:`); this is only what the buyer reads.
 */
export function pageDigits(value: string | null | undefined, language: string = pageLanguage()): string {
  const text = value ?? "";
  const zero = formatPageNumber(0, language);
  if (zero === "0" || zero.length !== 1) return text;
  const base = zero.codePointAt(0)!;
  return text.replace(/[0-9]/g, (digit) => String.fromCodePoint(base + Number(digit)));
}

/**
 * A phone number as the buyer reads it: Bangladesh mobiles grouped
 * ("০১৭১২-৩৪৫৬৭৮" on a Bangla page), in the page's digits. A `tel:` link and
 * a field's value take `fieldPhone`, in Latin digits.
 */
export function pagePhone(phone: string, language?: string): string {
  return pageDigits(formatBdMobile(phone), language);
}

/** A phone number as a field holds it (Latin digits, grouped as typed): what a buyer edits and sends. */
export function fieldPhone(phone: string): string {
  return formatBdMobile(phone);
}

/**
 * An order's number as the buyer reads it ("#১১০৫" on a Bangla page): the
 * shared format in the page's digits. An order without a number shows its
 * reference as it is.
 */
export function pageOrderNumber(orderNumber: number | null | undefined, fallbackId: string, language?: string): string {
  const text = formatOrderNumber(orderNumber, fallbackId);
  return typeof orderNumber === "number" ? pageDigits(text, language) : text;
}
