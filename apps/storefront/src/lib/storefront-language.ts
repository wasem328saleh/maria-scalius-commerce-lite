import { checkoutLanguageBaseCode } from "@scalius/shared/checkout-language-format";

export type StorefrontLanguage = "en" | "bn" | "ar";

/** The store language the storefront speaks: Arabic for `ar…`, Bangla for `bn…`, else English. */
export function storefrontLanguage(code: unknown): StorefrontLanguage {
  const base = checkoutLanguageBaseCode(code);
  return base === "ar" ? "ar" : base === "bn" ? "bn" : "en";
}
