"use client";

// Meta Pixel + GA4/GTM ইভেন্ট পাঠানোর হেল্পার (ব্রাউজারে)
type Fbq = (...args: unknown[]) => void;
declare global {
  interface Window {
    fbq?: Fbq;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    ttq?: { track: (e: string, p?: Record<string, unknown>) => void };
  }
}

const GA_MAP: Record<string, string> = {
  ViewContent: "view_item",
  AddToCart: "add_to_cart",
  InitiateCheckout: "begin_checkout",
  Purchase: "purchase",
};

export function track(event: string, params: Record<string, unknown> = {}, eventId?: string) {
  if (typeof window === "undefined") return;
  const data = { currency: "BDT", ...params };
  try {
    window.fbq?.("track", event, data, eventId ? { eventID: eventId } : undefined);
  } catch {}
  try {
    const ga = GA_MAP[event];
    if (ga) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: ga, ecommerce: { ...data, transaction_id: eventId } });
      window.gtag?.("event", ga, { ...data, transaction_id: eventId });
    }
  } catch {}
  try {
    window.ttq?.track(event === "Purchase" ? "CompletePayment" : event, data);
  } catch {}
}

// ---------- UTM সংরক্ষণ (কোন অ্যাড থেকে অর্ডার এল) ----------
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];

export function captureUtm() {
  try {
    const sp = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const k of UTM_KEYS) {
      const v = sp.get(k);
      if (v) found[k] = v;
    }
    if (Object.keys(found).length) localStorage.setItem("utm", JSON.stringify(found));
  } catch {}
}

export function getUtm(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem("utm") || "{}");
  } catch {
    return {};
  }
}
