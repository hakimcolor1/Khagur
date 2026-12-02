import { normalizePhone } from "@/lib/format";
import { addQuote, getQuotes, newId, setQuoteHandled } from "@/lib/store";
import { clientIp, isAdmin, rateLimit, str } from "@/lib/server-utils";

// গিফট / কর্পোরেট / হোলসেল কোটেশন রিকোয়েস্ট
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (str(body.website)) return Response.json({ ok: true });
  const phone = normalizePhone(str(body.phone, 20));
  const name = str(body.name, 80);
  if (name.length < 2 || !phone) {
    return Response.json({ ok: false, message: "নাম ও সঠিক মোবাইল নম্বর দিন।" }, { status: 400 });
  }
  if (!rateLimit(`quote:${clientIp(req)}`, 5, 60 * 60 * 1000)) {
    return Response.json({ ok: false, message: "কিছুক্ষণ পর আবার চেষ্টা করুন।" }, { status: 429 });
  }
  await addQuote({
    id: newId("Q"),
    createdAt: new Date().toISOString(),
    name,
    phone,
    company: str(body.company, 120),
    kind: str(body.kind, 40),
    quantity: str(body.quantity, 60),
    message: str(body.message, 800),
    handled: false,
  });
  return Response.json({ ok: true });
}

export async function GET(req: Request) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 });
  return Response.json({ ok: true, quotes: await getQuotes() });
}

export async function PATCH(req: Request) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  await setQuoteHandled(str(body.id, 40), body.handled === true);
  return Response.json({ ok: true });
}
