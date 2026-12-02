"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Order } from "@/lib/store";
import { SITE } from "@/lib/site";
import { ADVANCE_AMOUNT } from "@/lib/pricing";
import { taka, toBn } from "@/lib/format";

export function Invoice() {
  const id = useSearchParams().get("id") ?? "";
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const key = sessionStorage.getItem("adminKey") ?? "";
    fetch("/api/orders", { headers: { "x-admin-key": key } })
      .then((r) => r.json())
      .then((d) => {
        const o = (d.orders as Order[] | undefined)?.find((x) => x.id === id);
        if (o) setOrder(o);
        else setError("অর্ডার পাওয়া যায়নি বা লগইন করা নেই।");
      })
      .catch(() => setError("লোড করা যায়নি।"));
  }, [id]);

  if (error) return <p className="p-8 text-center text-red-700">{error}</p>;
  if (!order) return <p className="p-8 text-center">লোড হচ্ছে…</p>;

  const advance = order.payment.advanceTrxId ? ADVANCE_AMOUNT : 0;
  const cod = order.payment.method === "cod" ? order.total - advance : 0;

  return (
    <main className="mx-auto max-w-2xl bg-white p-6 text-[15px] print:p-0">
      <div className="no-print mb-4 flex justify-end">
        <button onClick={() => window.print()} className="btn btn-primary">প্রিন্ট করুন</button>
      </div>

      {/* ইনভয়েস */}
      <section className="rounded-lg border-2 border-stone-800 p-5">
        <div className="flex items-start justify-between border-b pb-3">
          <div>
            <p className="text-2xl font-bold">{SITE.brand}</p>
            <p className="text-sm">{SITE.address}</p>
            <p className="text-sm">হটলাইন: {SITE.hotline} · ট্রেড লাইসেন্স: {SITE.tradeLicense}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">ইনভয়েস</p>
            <p className="font-mono">{order.id}</p>
            <p className="text-sm">{new Date(order.createdAt).toLocaleDateString("bn-BD")}</p>
          </div>
        </div>
        <div className="mt-3">
          <p><b>প্রাপক:</b> {order.name} · {order.phone}</p>
          <p><b>ঠিকানা:</b> {order.address}, {order.thana}, {order.district}</p>
        </div>
        <table className="mt-4 w-full">
          <thead className="border-y text-left">
            <tr><th className="py-1.5">পণ্য</th><th>প্যাক</th><th className="text-right">পরিমাণ</th><th className="text-right">দাম</th></tr>
          </thead>
          <tbody>
            {order.lines.map((l, i) => (
              <tr key={i} className="border-b">
                <td className="py-1.5">{l.name}</td>
                <td>{l.packLabel}</td>
                <td className="text-right">{toBn(l.qty)}</td>
                <td className="text-right">{taka(l.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="ml-auto mt-3 w-64 space-y-1">
          <div className="flex justify-between"><dt>সাবটোটাল</dt><dd>{taka(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt>ছাড়</dt><dd>−{taka(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt>ডেলিভারি</dt><dd>{taka(order.delivery)}</dd></div>
          <div className="flex justify-between border-t pt-1 font-bold"><dt>মোট</dt><dd>{taka(order.total)}</dd></div>
          {order.payment.method !== "cod" && <div className="flex justify-between"><dt>পরিশোধিত</dt><dd>{taka(order.total)}</dd></div>}
          {advance > 0 && <div className="flex justify-between"><dt>অগ্রিম</dt><dd>−{taka(advance)}</dd></div>}
          <div className="flex justify-between text-lg font-bold"><dt>COD আদায়</dt><dd>{taka(cod)}</dd></div>
        </dl>
        <p className="mt-4 text-center text-sm">ধন্যবাদ! ডেলিভারির সময় পণ্য দেখে নিন। সমস্যা হলে ৭ দিনের মধ্যে জানান।</p>
      </section>

      {/* প্যাকেট স্টিকার */}
      <section className="mt-6 w-[90mm] break-before-page rounded-lg border-2 border-dashed border-stone-800 p-4 print:mt-0">
        <p className="text-lg font-bold">{SITE.brand}</p>
        <p className="font-mono text-sm">{order.id}</p>
        <p className="mt-2"><b>{order.name}</b></p>
        <p>{order.phone}</p>
        <p className="text-sm">{order.address}, {order.thana}, {order.district}</p>
        <p className="mt-2 text-xl font-bold">COD: {taka(cod)}</p>
        {order.giftWrap && <p className="font-semibold">🎁 গিফট র‍্যাপ</p>}
      </section>
    </main>
  );
}
