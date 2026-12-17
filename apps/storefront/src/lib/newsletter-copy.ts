// The newsletter's words in the store's language (English, Bangla and Arabic): the
// signup form (homepage section, footer, /newsletter), its consent line, the
// result page, the e-mail confirmation and unsubscribe pages, and the
// account's marketing preferences. The language is the active checkout
// language's base code (the layout's `storefrontCopy.languageCode`, or the
// checkout language read), so the newsletter speaks like the rest of the
// store. A merchant's own heading, text or button label replaces the default.
import { checkoutLanguageBaseCode } from "@scalius/shared/checkout-language-format";
import { ACCOUNT_MARKETING_COPY, type MarketingChannel } from "@scalius/shared/customer-marketing";
import { checkoutText } from "@/lib/checkout-text";
import { pageWait } from "@/lib/rate-limit-wait";

export type NewsletterLanguage = "en" | "bn" | "ar";

/**
 * Outcomes the result page (`/newsletter?status=…`) shows. Only this enum
 * ever enters a URL: never a phone, an e-mail or a token.
 */
export const NEWSLETTER_STATUSES = [
  "subscribed",
  "pending",
  "invalid",
  "rate_limited",
  "error",
  "confirmed",
  "unsubscribed",
  "link_invalid",
] as const;
export type NewsletterStatus = (typeof NEWSLETTER_STATUSES)[number];

/**
 * An outcome's words; a rate limit says the wait the store named
 * (`retryAfterSeconds`, in the page's digits), else a sentence with no time.
 */
export function newsletterStatusWords(
  copy: Pick<NewsletterCopy, "status" | "rateLimitedWait">,
  status: NewsletterStatus,
  retryAfterSeconds?: number,
): NewsletterStatusCopy {
  const words = copy.status[status];
  return status === "rate_limited" && retryAfterSeconds
    ? { ...words, text: checkoutText(copy.rateLimitedWait, { time: pageWait(retryAfterSeconds) }) }
    : words;
}

export function isNewsletterStatus(value: unknown): value is NewsletterStatus {
  return typeof value === "string" && (NEWSLETTER_STATUSES as readonly string[]).includes(value);
}

/** The store language the newsletter speaks: Arabic for `ar…`, Bangla for `bn…`, else English. */
export function newsletterLanguage(code: unknown): NewsletterLanguage {
  const base = checkoutLanguageBaseCode(code);
  return base === "ar" ? "ar" : base === "bn" ? "bn" : "en";
}

export interface NewsletterStatusCopy {
  title: string;
  text: string;
}

export interface NewsletterCopy {
  heading: string;
  text: string;
  phoneLabel: string;
  phonePlaceholder: string;
  emailLabel: string;
  emailOptionalLabel: string;
  emailPlaceholder: string;
  /** The WhatsApp box (its own consent, for the same number). */
  whatsappLabel: string;
  button: string;
  sending: string;
  /** The consent line under the form: the channels the form subscribes. */
  consent: (channels: { email: boolean }) => string;
  status: Record<NewsletterStatus, NewsletterStatusCopy>;
  /** `rate_limited`'s text when the store named its wait (`{time}`, "11:10"). */
  rateLimitedWait: string;
  /** The result page's heading when it shows the form alone. */
  pageTitle: string;
  continueShopping: string;
  channelName: Record<MarketingChannel, string>;
  confirmTitle: string;
  confirmText: string;
  confirmButton: string;
  unsubscribeTitle: string;
  unsubscribeQuestion: (input: { channel: string; contact: string }) => string;
  unsubscribeAlready: (input: { channel: string; contact: string }) => string;
  unsubscribeButton: string;
  unsubscribeNote: string;
  /** The answer to a mail client's one-click unsubscribe (plain text). */
  oneClickDone: string;
  oneClickInvalid: string;
  account: {
    heading: string;
    text: string;
    channelLabel: Record<MarketingChannel, string>;
    pending: string;
    needsEmail: string;
    needsPhone: string;
    save: string;
    saved: string;
    confirmRequested: string;
    failed: string;
  };
}

const ENGLISH: NewsletterCopy = {
  heading: "Get news and offers",
  text: "New arrivals, sales and offers, sent to your phone first.",
  phoneLabel: "Phone number",
  phonePlaceholder: "01XXXXXXXXX",
  emailLabel: "Email",
  emailOptionalLabel: "Email (optional)",
  emailPlaceholder: "you@example.com",
  whatsappLabel: "Also send offers to this number on WhatsApp",
  button: "Subscribe",
  sending: "Subscribing…",
  consent: ({ email }) => `Get news and offers by ${email ? "SMS and email" : "SMS"}. Unsubscribe anytime.`,
  status: {
    subscribed: {
      title: "You're subscribed",
      text: "Your selected channels are subscribed. You can unsubscribe anytime.",
    },
    pending: {
      title: "Check your email",
      text: "Confirm your email using the link we sent. Other selected channels are subscribed.",
    },
    invalid: {
      title: "Check your details",
      text: "Choose at least one channel and enter a valid phone number. Email offers also need an email address.",
    },
    rate_limited: {
      title: "Too many tries",
      text: "Please wait before trying again.",
    },
    error: {
      title: "Something went wrong",
      text: "We couldn't save that. Please try again.",
    },
    confirmed: {
      title: "Your email is confirmed",
      text: "You'll get news and offers by email. You can unsubscribe anytime.",
    },
    unsubscribed: {
      title: "You're unsubscribed",
      text: "You won't get these messages any more. Order and delivery updates still reach you.",
    },
    link_invalid: {
      title: "This link no longer works",
      text: "It may have expired or been used already.",
    },
  },
  rateLimitedWait: "Please try again in {time}.",
  pageTitle: "Newsletter",
  continueShopping: "Continue shopping",
  channelName: { email: "email", sms: "SMS", whatsapp: "WhatsApp", push: "browser notifications" },
  confirmTitle: "Confirm your subscription",
  confirmText: "Tap the button to get news and offers by email.",
  confirmButton: "Confirm subscription",
  unsubscribeTitle: "Unsubscribe",
  unsubscribeQuestion: ({ channel, contact }) => `Stop ${channel} messages to ${contact}?`,
  unsubscribeAlready: ({ channel, contact }) => `${contact} doesn't get ${channel} messages from us.`,
  unsubscribeButton: "Unsubscribe",
  unsubscribeNote: "Order and delivery updates are not affected.",
  oneClickDone: "You're unsubscribed.",
  oneClickInvalid: "This unsubscribe link is not valid.",
  account: {
    ...ACCOUNT_MARKETING_COPY.en,
    pending: "Waiting for you to confirm by email.",
    needsEmail: "Add an email to your account to get offers by email.",
    needsPhone: "Add a phone number to your account first.",
    save: "Save preferences",
    saved: "Preferences saved.",
    confirmRequested: "Preferences saved. Check your email and tap the link to confirm.",
    failed: "We couldn't save your preferences. Please try again.",
  },
};

const BANGLA: NewsletterCopy = {
  heading: "নতুন খবর ও অফার পান",
  text: "নতুন পণ্য, সেল আর অফারের খবর সবার আগে আপনার মোবাইলে।",
  phoneLabel: "মোবাইল নম্বর",
  phonePlaceholder: "01XXXXXXXXX",
  emailLabel: "ইমেইল",
  emailOptionalLabel: "ইমেইল (ঐচ্ছিক)",
  emailPlaceholder: "you@example.com",
  whatsappLabel: "এই নম্বরে হোয়াটসঅ্যাপেও অফার পাঠান",
  button: "সাবস্ক্রাইব করুন",
  sending: "সাবস্ক্রাইব হচ্ছে…",
  consent: ({ email }) => `${email ? "এসএমএস ও ইমেইলে" : "এসএমএসে"} নতুন খবর ও অফার পাবেন। যেকোনো সময় আনসাবস্ক্রাইব করতে পারবেন।`,
  status: {
    subscribed: {
      title: "সাবস্ক্রাইব হয়েছে",
      text: "নির্বাচিত মাধ্যমগুলোতে সাবস্ক্রাইব হয়েছে। যেকোনো সময় আনসাবস্ক্রাইব করতে পারবেন।",
    },
    pending: {
      title: "আপনার ইমেইল দেখুন",
      text: "পাঠানো লিংকে ইমেইল নিশ্চিত করুন। অন্য নির্বাচিত মাধ্যমগুলোতে সাবস্ক্রাইব হয়েছে।",
    },
    invalid: {
      title: "তথ্য আবার দেখুন",
      text: "অন্তত একটি মাধ্যম বাছুন ও সঠিক মোবাইল নম্বর দিন। ইমেইলে অফার পেতে ইমেইল ঠিকানা দিন।",
    },
    rate_limited: {
      title: "অনেকবার চেষ্টা করা হয়েছে",
      text: "কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।",
    },
    error: {
      title: "কিছু একটা সমস্যা হয়েছে",
      text: "সেভ করা যায়নি। আবার চেষ্টা করুন।",
    },
    confirmed: {
      title: "ইমেইল নিশ্চিত হয়েছে",
      text: "এখন থেকে ইমেইলে নতুন খবর ও অফার পাবেন। যেকোনো সময় আনসাবস্ক্রাইব করতে পারবেন।",
    },
    unsubscribed: {
      title: "আনসাবস্ক্রাইব হয়েছে",
      text: "আপনাকে আর এই বার্তা পাঠানো হবে না। অর্ডার ও ডেলিভারির খবর আগের মতোই পাবেন।",
    },
    link_invalid: {
      title: "লিংকটি আর কাজ করছে না",
      text: "লিংকটির মেয়াদ শেষ হয়ে গেছে বা আগেই ব্যবহার করা হয়েছে।",
    },
  },
  rateLimitedWait: "{time} পরে আবার চেষ্টা করুন।",
  pageTitle: "নিউজলেটার",
  continueShopping: "কেনাকাটা চালিয়ে যান",
  channelName: { email: "ইমেইল", sms: "এসএমএস", whatsapp: "হোয়াটসঅ্যাপ", push: "ব্রাউজার বিজ্ঞপ্তি" },
  confirmTitle: "সাবস্ক্রিপশন নিশ্চিত করুন",
  confirmText: "ইমেইলে নতুন খবর ও অফার পেতে নিচের বাটনে ট্যাপ করুন।",
  confirmButton: "সাবস্ক্রিপশন নিশ্চিত করুন",
  unsubscribeTitle: "আনসাবস্ক্রাইব",
  unsubscribeQuestion: ({ channel, contact }) => `${contact}-এ ${channel} বার্তা পাঠানো বন্ধ করবেন?`,
  unsubscribeAlready: ({ channel, contact }) => `${contact}-এ আমরা ${channel} বার্তা পাঠাই না।`,
  unsubscribeButton: "আনসাবস্ক্রাইব করুন",
  unsubscribeNote: "অর্ডার ও ডেলিভারির খবর বন্ধ হবে না।",
  oneClickDone: "আনসাবস্ক্রাইব হয়েছে।",
  oneClickInvalid: "এই আনসাবস্ক্রাইব লিংকটি সঠিক নয়।",
  account: {
    ...ACCOUNT_MARKETING_COPY.bn,
    pending: "ইমেইলে নিশ্চিত করার অপেক্ষায়।",
    needsEmail: "ইমেইলে অফার পেতে আপনার অ্যাকাউন্টে একটি ইমেইল যোগ করুন।",
    needsPhone: "আগে আপনার অ্যাকাউন্টে একটি মোবাইল নম্বর যোগ করুন।",
    save: "পছন্দ সেভ করুন",
    saved: "পছন্দ সেভ হয়েছে।",
    confirmRequested: "পছন্দ সেভ হয়েছে। নিশ্চিত করতে আপনার ইমেইলের লিংকে ট্যাপ করুন।",
    failed: "পছন্দ সেভ করা যায়নি। আবার চেষ্টা করুন।",
  },
};

const ARABIC: NewsletterCopy = {
  heading: "احصل على الأخبار والعروض",
  text: "المنتجات الجديدة والعروض والتخفيضات، تصلك على هاتفك أولًا.",
  phoneLabel: "رقم الهاتف",
  phonePlaceholder: "01XXXXXXXXX",
  emailLabel: "البريد الإلكتروني",
  emailOptionalLabel: "البريد الإلكتروني (اختياري)",
  emailPlaceholder: "you@example.com",
  whatsappLabel: "أرسل العروض أيضًا إلى هذا الرقم عبر واتساب",
  button: "اشترك",
  sending: "جارٍ الاشتراك…",
  consent: ({ email }) => `احصل على الأخبار والعروض عبر ${email ? "الرسائل النصية والبريد الإلكتروني" : "الرسائل النصية"}. يمكنك إلغاء الاشتراك في أي وقت.`,
  status: {
    subscribed: {
      title: "تم اشتراكك",
      text: "تم الاشتراك في القنوات المختارة. يمكنك إلغاء الاشتراك في أي وقت.",
    },
    pending: {
      title: "تحقق من بريدك الإلكتروني",
      text: "أكّد بريدك الإلكتروني عبر الرابط الذي أرسلناه. القنوات الأخرى المختارة مشتركة.",
    },
    invalid: {
      title: "تحقق من بياناتك",
      text: "اختر قناة واحدة على الأقل وأدخل رقم هاتف صالحًا. العروض عبر البريد الإلكتروني تحتاج أيضًا إلى عنوان بريد إلكتروني.",
    },
    rate_limited: {
      title: "محاولات كثيرة جدًا",
      text: "يُرجى الانتظار قبل المحاولة مرة أخرى.",
    },
    error: {
      title: "حدث خطأ ما",
      text: "تعذّر حفظ ذلك. حاول مرة أخرى.",
    },
    confirmed: {
      title: "تم تأكيد بريدك الإلكتروني",
      text: "ستصلك الأخبار والعروض عبر البريد الإلكتروني. يمكنك إلغاء الاشتراك في أي وقت.",
    },
    unsubscribed: {
      title: "تم إلغاء اشتراكك",
      text: "لن تصلك هذه الرسائل بعد الآن. تصل إليك تحديثات الطلب والتوصيل كما هي.",
    },
    link_invalid: {
      title: "هذا الرابط لم يعد يعمل",
      text: "قد تكون صلاحيته انتهت أو استُخدم من قبل.",
    },
  },
  rateLimitedWait: "يُرجى المحاولة مرة أخرى خلال {time}.",
  pageTitle: "النشرة البريدية",
  continueShopping: "متابعة التسوق",
  channelName: { email: "البريد الإلكتروني", sms: "الرسائل النصية", whatsapp: "واتساب", push: "إشعارات المتصفح" },
  confirmTitle: "تأكيد اشتراكك",
  confirmText: "انقر الزر لتصلك الأخبار والعروض عبر البريد الإلكتروني.",
  confirmButton: "تأكيد الاشتراك",
  unsubscribeTitle: "إلغاء الاشتراك",
  unsubscribeQuestion: ({ channel, contact }) => `إيقاف رسائل ${channel} إلى ${contact}؟`,
  unsubscribeAlready: ({ channel, contact }) => `${contact} لا يتلقى رسائل ${channel} منا.`,
  unsubscribeButton: "إلغاء الاشتراك",
  unsubscribeNote: "لا تتأثر تحديثات الطلب والتوصيل.",
  oneClickDone: "تم إلغاء اشتراكك.",
  oneClickInvalid: "رابط إلغاء الاشتراك هذا غير صالح.",
  account: {
    ...ACCOUNT_MARKETING_COPY.ar,
    pending: "بانتظار تأكيدك عبر البريد الإلكتروني.",
    needsEmail: "أضف بريدًا إلكترونيًا إلى حسابك لتصلك العروض عبر البريد.",
    needsPhone: "أضف رقم هاتف إلى حسابك أولًا.",
    save: "حفظ التفضيلات",
    saved: "تم حفظ التفضيلات.",
    confirmRequested: "تم حفظ التفضيلات. تحقق من بريدك وانقر الرابط للتأكيد.",
    failed: "تعذّر حفظ تفضيلاتك. حاول مرة أخرى.",
  },
};

const COPY: Record<NewsletterLanguage, NewsletterCopy> = { en: ENGLISH, bn: BANGLA, ar: ARABIC };

export function newsletterCopy(language: NewsletterLanguage): NewsletterCopy {
  return COPY[language];
}
