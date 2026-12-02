import { ADVANCE_AMOUNT, calculate, type CartItem } from "@/lib/pricing";
import { isValidLocation } from "@/lib/locations";
import { normalizePhone, taka } from "@/lib/format";
import { addOrder, getOrders, markLeadConverted, newId, type Order, type PaymentMethod } from "@/lib/store";
import { clientIp, isAdmin, rateLimit, sendMetaPurchase, sendSms, str } from "@/lib/server-utils";
import { SITE } from "@/lib/site";

const METHODS: PaymentMethod[] = ["cod", "bkash", "nagad", "rocket"];
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000;

function fail(message: string, status = 400) {
  return Response.json({ ok: false, message }, { status });
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail("অনুরোধটি সঠিক নয়।");
  }

  // বট ফাঁদ (honeypot): মানুষ এই ফিল্ড দেখে না, বট পূরণ করে
  if (str(body.website)) return Response.json({ ok: true, id: "OK" });

  // বাংলাদেশের মোবাইল নেটওয়ার্কে অনেক গ্রাহক একই IP শেয়ার করে (CGNAT),
  // তাই IP লিমিট শুধু বট-বার্স্ট ঠেকাতে; আসল স্প্যাম কন্ট্রোল নিচে নম্বর-ভিত্তিক।
  if (!rateLimit(`order-ip:${ip}`, 30, 10 * 60 * 1000)) {
    return fail("অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন বা আমাদের কল করুন।", 429);
  }

  const name = str(body.name, 80);
  const phone = normalizePhone(str(body.phone, 20));
  const address = str(body.address, 300);
  const district = str(body.district, 40);
  const thana = str(body.thana, 40);
  const note = str(body.note, 500);
  const method = str(body.paymentMethod, 10) as PaymentMethod;
  const trxId = str(body.trxId, 40).toUpperCase();
  const advanceTrxId = str(body.advanceTrxId, 40).toUpperCase();
  const giftWrap = body.giftWrap === true;

  if (name.length < 2) return fail("আপনার নাম লিখুন।");
  if (!phone) return fail("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (০১৩–০১৯ দিয়ে শুরু)।");
  if (address.length < 8) return fail("সম্পূর্ণ ঠিকানা লিখুন (বাড়ি/রোড/এলাকা)।");
  if (!isValidLocation(district, thana)) return fail("জেলা ও থানা/উপজেলা নির্বাচন করুন।");
  if (!METHODS.includes(method)) return fail("পেমেন্ট পদ্ধতি নির্বাচন করুন।");

  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
  const items: CartItem[] = rawItems.map((i: Record<string, unknown>) => ({
    productId: str(i?.productId, 40),
    packId: str(i?.packId, 20),
    qty: Number(i?.qty) || 0,
  }));

  // দাম সবসময় সার্ভারে নতুন করে হিসাব হয় — ব্রাউজারের পাঠানো দাম বিশ্বাস করা হয় না
  const t = calculate(items, district, thana);
  if (!t.lines.length || !t.zone) return fail("অন্তত একটি প্রোডাক্ট নির্বাচন করুন।");

  if (method !== "cod" && trxId.length < 6) return fail("পেমেন্টের ট্রানজ্যাকশন আইডি (TrxID) দিন।");
  if (method === "cod" && t.advanceRequired && advanceTrxId.length < 6) {
    return fail(`এই অর্ডারে ${taka(ADVANCE_AMOUNT)} অগ্রিম পাঠিয়ে ট্রানজ্যাকশন আইডি দিন।`);
  }

  if (!rateLimit(`order-phone:${phone}`, 3, 24 * 60 * 60 * 1000)) {
    return fail("এই নম্বর থেকে আজ অনেকগুলো অর্ডার এসেছে। প্রয়োজনে হটলাইনে কল করুন।", 429);
  }

  // ডুপ্লিকেট অর্ডার: একই নম্বর থেকে ৩০ মিনিটের মধ্যে একই পণ্য
  const orders = await getOrders();
  const sig = t.lines.map((l) => `${l.productId}:${l.packId}:${l.qty}`).sort().join("|");
  const dup = orders.find(
    (o) =>
      o.phone === phone &&
      Date.now() - new Date(o.createdAt).getTime() < DUPLICATE_WINDOW_MS &&
      o.lines.map((l) => `${l.productId}:${l.packId}:${l.qty}`).sort().join("|") === sig,
  );
  if (dup) {
    return Response.json({ ok: true, id: dup.id, duplicate: true, total: dup.total });
  }

  const utmRaw = (body.utm && typeof body.utm === "object" ? body.utm : {}) as Record<string, unknown>;
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"]) {
    const v = str(utmRaw[k], 200);
    if (v) utm[k] = v;
  }

  const order: Order = {
    id: newId("KB"),
    createdAt: new Date().toISOString(),
    status: "pending",
    name,
    phone,
    address,
    district,
    thana,
    zone: t.zone,
    note,
    giftWrap,
    lines: t.lines,
    subtotal: t.subtotal,
    discount: t.discount,
    delivery: t.delivery,
    total: t.total,
    payment: { method, trxId, advanceTrxId, paid: false },
    utm,
    ip,
    adminNote: "",
  };

  await addOrder(order);
  await markLeadConverted(phone).catch(() => undefined);

  // কনফার্মেশন SMS ও Meta CAPI — অর্ডার সেভ হওয়ার পরে, ব্যর্থ হলেও অর্ডার থাকে
  void sendSms(
    phone,
    `${SITE.brandEn}: আপনার অর্ডার ${order.id} পেয়েছি। মোট ${taka(order.total)}। শীঘ্রই কল করে কনফার্ম করা হবে। হটলাইন ${SITE.hotline}`,
  );
  void sendMetaPurchase({
    eventId: order.id,
    value: order.total,
    phone,
    ip,
    userAgent: req.headers.get("user-agent") ?? "",
    url: req.headers.get("referer") ?? SITE.url,
    contentIds: t.lines.map((l) => l.productId),
  });

  return Response.json({ ok: true, id: order.id, total: order.total });
}

// অ্যাডমিন: সব অর্ডার
export async function GET(req: Request) {
  if (!isAdmin(req)) return fail("অনুমতি নেই", 401);
  return Response.json({ ok: true, orders: await getOrders() });
}
