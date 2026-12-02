"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon, WhatsAppIcon } from "@/components/Icon";
import { SITE, telLink, whatsappLink } from "@/lib/site";
import { taka, toBn } from "@/lib/format";
import { track } from "@/lib/track";

type Last = {
  id: string;
  duplicate: boolean;
  name: string;
  phone: string;
  district: string;
  thana: string;
  method: string;
  lines: { name: string; pack: string; qty: number; total: number; productId: string }[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
};

export function ThankYou() {
  const id = useSearchParams().get("id") ?? "";
  const [order, setOrder] = useState<Last | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("lastOrder");
      const o = raw ? (JSON.parse(raw) as Last) : null;
      if (o && o.id === id) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setOrder(o);
        // Purchase ইভেন্ট একবারই — event_id = অর্ডার আইডি (সার্ভারের CAPI-এর সাথে ডিডুপ্লিকেশন)
        const key = `purchase-sent-${o.id}`;
        if (!o.duplicate && !sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          track(
            "Purchase",
            { value: o.total, content_ids: o.lines.map((l) => l.productId), content_type: "product", num_items: o.lines.length },
            o.id,
          );
        }
      }
    } catch {}
  }, [id]);

  const waText = order
    ? `আসসালামু আলাইকুম, আমার অর্ডার নম্বর ${order.id}। নাম: ${order.name}, মোট: ${order.total} টাকা। অর্ডারটি কনফার্ম করতে চাই।`
    : `আসসালামু আলাইকুম, আমার অর্ডার নম্বর ${id}। অর্ডারটি কনফার্ম করতে চাই।`;

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-2xl bg-white p-6 text-center shadow-md ring-1 ring-sand md:p-8">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-leaf-mid text-white">
          <Icon name="check" className="size-9" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-brand-dark md:text-3xl">
          {order?.duplicate ? "এই অর্ডারটি আগেই পেয়েছি" : "ধন্যবাদ! অর্ডার সফল হয়েছে"}
        </h1>
        <p className="mt-2 text-stone-600">
          অর্ডার নম্বর: <b className="font-mono text-brand-dark">{id}</b>
        </p>
        <p className="mt-3 text-[15px] text-stone-700">
          আমাদের প্রতিনিধি শীঘ্রই <b>{order ? toBn(order.phone) : "আপনার নম্বরে"}</b> কল করে অর্ডার কনফার্ম করবেন।
          দয়া করে ফোনটি খোলা রাখুন।
        </p>

        {order && (
          <div className="mt-6 rounded-xl bg-cream p-4 text-left text-[15px]">
            <ul className="divide-y divide-sand">
              {order.lines.map((l, i) => (
                <li key={i} className="flex justify-between gap-2 py-1.5">
                  <span>{l.name} ({l.pack} × {toBn(l.qty)})</span>
                  <span>{taka(l.total)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-1 border-t border-sand pt-2">
              {order.discount > 0 && (
                <div className="flex justify-between text-leaf-mid"><dt>ছাড়</dt><dd>−{taka(order.discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt>ডেলিভারি</dt><dd>{order.delivery ? taka(order.delivery) : "ফ্রি"}</dd></div>
              <div className="flex justify-between text-lg font-bold"><dt>মোট</dt><dd>{taka(order.total)}</dd></div>
            </dl>
            <p className="mt-2 text-sm text-stone-600">ঠিকানা: {order.thana}, {order.district}</p>
          </div>
        )}

        <div className="mt-6 grid gap-3">
          <a href={whatsappLink(waText)} target="_blank" rel="noopener" className="btn w-full bg-[#25D366] text-white">
            <WhatsAppIcon className="size-5" /> হোয়াটসঅ্যাপে কনফার্ম করুন
          </a>
          <a href={telLink} className="btn btn-outline w-full text-brand">
            <Icon name="phone" className="size-5" /> কল করুন: {SITE.hotlineDisplay}
          </a>
          <Link href="/" className="mt-1 text-[15px] font-semibold text-leaf-mid hover:underline">← আরও কেনাকাটা করুন</Link>
        </div>
      </div>
    </div>
  );
}
