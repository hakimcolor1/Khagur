import "server-only";
import crypto from "crypto";

// ---------- রেট লিমিট (মেমোরিতে; একাধিক সার্ভারে চালালে Redis ব্যবহার করুন) ----------
const hits = new Map<string, number[]>();

/** windowMs সময়ের মধ্যে limit বারের বেশি হলে false */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(key, list);
    return false;
  }
  list.push(now);
  hits.set(key, list);
  return true;
}

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

// ---------- অ্যাডমিন অথেন্টিকেশন ----------
export function isAdmin(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  const given = req.headers.get("x-admin-key") ?? "";
  if (!expected || expected.length < 6) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function str(v: unknown, max = 500) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

// ---------- Meta Conversions API (সার্ভার-সাইড Purchase ইভেন্ট) ----------
// ব্রাউজার Pixel-এর সাথে একই event_id পাঠানো হয়, তাই Meta ডুপ্লিকেট বাদ দেয়।
export async function sendMetaPurchase(opts: {
  eventId: string;
  value: number;
  phone: string;
  ip: string;
  userAgent: string;
  url: string;
  contentIds: string[];
}) {
  const pixel = process.env.NEXT_PUBLIC_FB_PIXEL_ID;
  const token = process.env.FB_CAPI_TOKEN;
  if (!pixel || !token) return;
  const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
  const body = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: opts.eventId,
        action_source: "website",
        event_source_url: opts.url,
        user_data: {
          ph: [sha("88" + opts.phone)],
          country: [sha("bd")],
          client_ip_address: opts.ip,
          client_user_agent: opts.userAgent,
        },
        custom_data: {
          currency: "BDT",
          value: opts.value,
          content_ids: opts.contentIds,
          content_type: "product",
        },
      },
    ],
  };
  try {
    await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e) {
    console.error("Meta CAPI error", e);
  }
}

// ---------- SMS কনফার্মেশন ----------
// আপনার BD SMS গেটওয়ের (যেমন BulkSMSBD, SSL Wireless) API তথ্য .env-এ দিন।
// SMS_API_URL-এ {to} ও {msg} প্লেসহোল্ডার থাকবে।
export async function sendSms(phone: string, message: string) {
  const tpl = process.env.SMS_API_URL;
  if (!tpl) {
    console.log(`[SMS skipped – SMS_API_URL not set] ${phone}: ${message}`);
    return;
  }
  try {
    const url = tpl.replace("{to}", "88" + phone).replace("{msg}", encodeURIComponent(message));
    await fetch(url);
  } catch (e) {
    console.error("SMS error", e);
  }
}
