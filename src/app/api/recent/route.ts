import { connection } from "next/server";
import { getOrders } from "@/lib/store";

// সোশ্যাল প্রুফ পপআপের জন্য — শুধু আসল অর্ডার থেকে (নাম/নম্বর গোপন রেখে)
export async function GET() {
  await connection(); // প্রতিবার রিকোয়েস্টের সময় নতুন ডেটা
  const orders = await getOrders();
  const since = Date.now() - 48 * 60 * 60 * 1000;
  const recent = orders
    .filter((o) => o.status !== "cancelled" && new Date(o.createdAt).getTime() > since)
    .slice(0, 10)
    .map((o) => ({
      district: o.district,
      product: o.lines[0]?.name ?? "খেজুর",
      at: o.createdAt,
    }));
  return Response.json({ recent }, { headers: { "Cache-Control": "public, max-age=60" } });
}
