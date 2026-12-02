import { normalizePhone } from "@/lib/format";
import { getLeads, upsertLead } from "@/lib/store";
import { clientIp, isAdmin, rateLimit, str } from "@/lib/server-utils";

// ইনকমপ্লিট অর্ডার ক্যাপচার: নম্বর দিয়ে ফর্ম ছেড়ে গেলে সেভ হয়, পরে ফলো-আপ করা যায়
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const phone = normalizePhone(str(body.phone, 20));
  if (!phone) return Response.json({ ok: false }, { status: 400 });
  if (!rateLimit(`lead:${clientIp(req)}`, 20, 60 * 60 * 1000)) {
    return Response.json({ ok: false }, { status: 429 });
  }
  await upsertLead({
    phone,
    name: str(body.name, 80),
    district: str(body.district, 40),
    items: str(body.items, 300),
  });
  return Response.json({ ok: true });
}

export async function GET(req: Request) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 });
  return Response.json({ ok: true, leads: await getLeads() });
}
