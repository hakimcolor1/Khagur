// ============================================================
//  সাইট কনফিগারেশন — এখানের তথ্য আপনার আসল তথ্য দিয়ে বদলে নিন
//  (ব্র্যান্ড নাম, ফোন, ট্রেড লাইসেন্স, পেমেন্ট নম্বর ইত্যাদি)
// ============================================================

export const SITE = {
  brand: "খেজুর বাজার",
  brandEn: "Khejur Bazar",
  tagline: "১০০% খাঁটি আমদানিকৃত খেজুর",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  // যোগাযোগ — আসল নম্বর বসান
  hotline: "01700000000",
  hotlineDisplay: "০১৭০০-০০০০০০",
  whatsapp: "8801700000000", // দেশের কোডসহ, + ছাড়া
  messenger: "https://m.me/your.facebook.page",
  email: "info@example.com",
  address: "বাড়ি #১২, রোড #৫, মিরপুর-১০, ঢাকা-১২১৬",
  tradeLicense: "TRAD/DNCC/000000/2026",
  bsti: "", // প্রযোজ্য হলে নম্বর দিন, ফাঁকা থাকলে দেখাবে না

  social: {
    facebook: "https://facebook.com/your.page",
    instagram: "https://instagram.com/your.page",
    youtube: "https://youtube.com/@your.channel",
  },

  // মোবাইল ব্যাংকিং (ম্যানুয়াল ট্রানজ্যাকশন আইডি ভেরিফিকেশন)
  payment: {
    bkash: "01700000000",
    nagad: "01700000000",
    rocket: "017000000001",
    accountType: "পার্সোনাল / মার্চেন্ট",
  },

  // রমজান কাউন্টডাউন — চাঁদ দেখার ওপর নির্ভরশীল, আনুমানিক তারিখ।
  // ফাঁকা রাখলে কাউন্টডাউন দেখাবে না।
  ramadanStart: "2027-02-08T18:00:00+06:00",
} as const;

export const telLink = `tel:${SITE.hotline}`;

export function whatsappLink(text: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}
