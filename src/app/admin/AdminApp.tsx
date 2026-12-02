"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Lead, Order, OrderStatus, Quote } from "@/lib/store";
import { taka, toBn } from "@/lib/format";
import { ADVANCE_AMOUNT } from "@/lib/pricing";

const STATUS: Record<OrderStatus, { label: string; cls: string }> = {
  pending: { label: "নতুন", cls: "bg-amber-100 text-amber-800" },
  confirmed: { label: "কনফার্ম", cls: "bg-blue-100 text-blue-800" },
  shipped: { label: "কুরিয়ারে", cls: "bg-violet-100 text-violet-800" },
  delivered: { label: "ডেলিভার্ড", cls: "bg-green-100 text-green-800" },
  cancelled: { label: "বাতিল", cls: "bg-stone-200 text-stone-700" },
  returned: { label: "রিটার্ন", cls: "bg-red-100 text-red-800" },
};
const PAY: Record<string, string> = { cod: "COD", bkash: "বিকাশ", nagad: "নগদ", rocket: "রকেট" };

type Tab = "orders" | "leads" | "quotes" | "reports";

function useAdminFetch(key: string) {
  return useCallback(
    (url: string, init?: RequestInit) =>
      fetch(url, { ...init, headers: { ...(init?.headers ?? {}), "x-admin-key": key, "Content-Type": "application/json" } }),
    [key],
  );
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("bn-BD", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

/** কাস্টমারকে হোয়াটসঅ্যাপ মেসেজ (প্রি-ফিল্ড) */
function customerWa(phone: string, text: string) {
  return `https://wa.me/88${phone}?text=${encodeURIComponent(text)}`;
}

export function AdminApp() {
  const [key, setKey] = useState("");
  const [authed, setAuthed] = useState(false);
  const [loginErr, setLoginErr] = useState("");
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const af = useAdminFetch(key);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [o, l, qq] = await Promise.all([af("/api/orders"), af("/api/leads"), af("/api/quotes")]);
      if (o.status === 401) {
        setAuthed(false);
        setLoginErr("পাসওয়ার্ড ভুল অথবা .env.local-এ ADMIN_PASSWORD সেট করা নেই।");
        sessionStorage.removeItem("adminKey");
        return;
      }
      setOrders((await o.json()).orders ?? []);
      setLeads((await l.json()).leads ?? []);
      setQuotes((await qq.json()).quotes ?? []);
      setAuthed(true);
      sessionStorage.setItem("adminKey", key);
    } finally {
      setLoading(false);
    }
  }, [af, key]);

  useEffect(() => {
    const saved = sessionStorage.getItem("adminKey");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setKey(saved);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (key && !authed && sessionStorage.getItem("adminKey") === key) void load();
  }, [key, authed, load]);

  async function patchOrder(id: string, body: Record<string, unknown>) {
    const res = await af(`/api/orders/${id}`, { method: "PATCH", body: JSON.stringify(body) });
    const json = await res.json();
    if (json.ok) setOrders((prev) => prev.map((o) => (o.id === id ? json.order : o)));
  }

  async function toggleQuote(id: string, handled: boolean) {
    await af("/api/quotes", { method: "PATCH", body: JSON.stringify({ id, handled }) });
    setQuotes((prev) => prev.map((x) => (x.id === id ? { ...x, handled } : x)));
  }

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (filter === "all" || o.status === filter) &&
        (!s || o.id.toLowerCase().includes(s) || o.phone.includes(s) || o.name.toLowerCase().includes(s)),
    );
  }, [orders, filter, q]);

  const openLeads = leads.filter((l) => !l.converted);

  function exportCsv() {
    // Steadfast / Pathao বাল্ক আপলোডের উপযোগী CSV
    const rows = [["Invoice", "Name", "Address", "Phone", "Amount", "Note"]];
    for (const o of shown.filter((x) => x.status === "confirmed")) {
      const cod = o.payment.method === "cod" ? o.total - (o.payment.advanceTrxId ? ADVANCE_AMOUNT : 0) : 0;
      rows.push([o.id, o.name, `${o.address}, ${o.thana}, ${o.district}`, o.phone, String(cod), o.note]);
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `courier-confirmed-orders.csv`;
    a.click();
  }

  if (!authed) {
    return (
      <main className="grid min-h-dvh place-items-center bg-cream px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setLoginErr("");
            sessionStorage.setItem("adminKey", key);
            void load();
          }}
          className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-md ring-1 ring-sand"
        >
          <h1 className="text-2xl font-bold text-brand-dark">অ্যাডমিন লগইন</h1>
          <label className="mt-4 grid gap-1">
            <span className="text-sm font-semibold">পাসওয়ার্ড</span>
            <input type="password" className="field" value={key} onChange={(e) => setKey(e.target.value)} autoFocus />
          </label>
          {loginErr && <p className="mt-2 text-sm text-red-700">{loginErr}</p>}
          <button className="btn btn-primary mt-4 w-full" disabled={loading}>{loading ? "লোড হচ্ছে…" : "লগইন"}</button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-stone-50 pb-10">
      <header className="sticky top-0 z-10 border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h1 className="text-xl font-bold text-brand-dark">অ্যাডমিন প্যানেল</h1>
          <nav className="flex flex-wrap gap-1.5 text-sm">
            {([
              ["orders", `অর্ডার (${toBn(orders.length)})`],
              ["leads", `ইনকমপ্লিট (${toBn(openLeads.length)})`],
              ["quotes", `কোটেশন (${toBn(quotes.filter((x) => !x.handled).length)})`],
              ["reports", "রিপোর্ট"],
            ] as [Tab, string][]).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-2 font-semibold ${tab === t ? "bg-leaf-mid text-white" : "bg-stone-100 hover:bg-stone-200"}`}
              >
                {label}
              </button>
            ))}
            <button onClick={() => void load()} className="rounded-lg bg-stone-100 px-3 py-2 font-semibold hover:bg-stone-200">
              {loading ? "…" : "রিফ্রেশ"}
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-5">
        {tab === "orders" && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <input className="field max-w-xs" placeholder="আইডি / নম্বর / নাম খুঁজুন" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className="field max-w-45" value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | "all")}>
                <option value="all">সব স্ট্যাটাস</option>
                {Object.entries(STATUS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
              <button onClick={exportCsv} className="btn min-h-11 bg-brand px-4 text-sm text-white">কনফার্ম অর্ডার CSV (কুরিয়ার)</button>
            </div>

            <div className="mt-4 space-y-3">
              {shown.map((o) => (
                <article key={o.id} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-bold">{o.id}</p>
                      <p className="text-xs text-stone-500">{fmtDate(o.createdAt)}</p>
                      <p className="mt-1 font-semibold">{o.name} · <a href={`tel:${o.phone}`} className="text-leaf-mid">{o.phone}</a></p>
                      <p className="text-sm text-stone-600">{o.address}, {o.thana}, {o.district}</p>
                      {o.note && <p className="mt-1 text-sm text-amber-700">নোট: {o.note}</p>}
                      {o.giftWrap && <p className="text-sm font-semibold text-violet-700">🎁 গিফট র‍্যাপ</p>}
                      {Object.keys(o.utm).length > 0 && (
                        <p className="mt-1 text-xs text-stone-400">উৎস: {o.utm.utm_source ?? ""} / {o.utm.utm_campaign ?? ""}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span>
                      <p className="mt-1 text-xl font-bold">{taka(o.total)}</p>
                      <p className="text-xs text-stone-500">
                        {PAY[o.payment.method]}
                        {o.payment.trxId && ` · TrxID ${o.payment.trxId}`}
                        {o.payment.advanceTrxId && ` · অগ্রিম ${o.payment.advanceTrxId}`}
                      </p>
                      {o.payment.method !== "cod" || o.payment.advanceTrxId ? (
                        <label className="mt-1 inline-flex items-center gap-1 text-xs">
                          <input type="checkbox" checked={o.payment.paid} onChange={(e) => patchOrder(o.id, { paid: e.target.checked })} />
                          পেমেন্ট যাচাই হয়েছে
                        </label>
                      ) : null}
                    </div>
                  </div>
                  <ul className="mt-3 rounded-lg bg-stone-50 p-2 text-sm">
                    {o.lines.map((l, i) => (
                      <li key={i} className="flex justify-between">
                        <span>{l.name} — {l.packLabel} × {toBn(l.qty)}{l.preorder ? " (প্রি-অর্ডার)" : ""}</span>
                        <span>{taka(l.lineTotal)}</span>
                      </li>
                    ))}
                    <li className="mt-1 flex justify-between border-t pt-1 text-stone-500">
                      <span>
                        {o.discount > 0 && `ছাড় −${taka(o.discount)} · `}ডেলিভারি {o.delivery ? taka(o.delivery) : "ফ্রি"}
                      </span>
                    </li>
                  </ul>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <select
                      className="field min-h-10 max-w-40 py-1.5 text-sm"
                      value={o.status}
                      onChange={(e) => patchOrder(o.id, { status: e.target.value })}
                    >
                      {Object.entries(STATUS).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                      ))}
                    </select>
                    <a
                      href={customerWa(o.phone, `আসসালামু আলাইকুম ${o.name}, আপনার অর্ডার ${o.id} (মোট ${o.total} টাকা) কনফার্ম করতে চাচ্ছি।`)}
                      target="_blank"
                      rel="noopener"
                      className="rounded-lg bg-[#25D366] px-3 py-2 text-sm font-semibold text-white"
                    >
                      হোয়াটসঅ্যাপ
                    </a>
                    <Link href={`/admin/invoice?id=${o.id}`} target="_blank" className="rounded-lg bg-stone-800 px-3 py-2 text-sm font-semibold text-white">
                      ইনভয়েস/স্টিকার প্রিন্ট
                    </Link>
                    <input
                      className="field min-h-10 flex-1 py-1.5 text-sm"
                      placeholder="অ্যাডমিন নোট (যেমন: কল ধরেনি)"
                      defaultValue={o.adminNote}
                      onBlur={(e) => e.target.value !== o.adminNote && patchOrder(o.id, { adminNote: e.target.value })}
                    />
                  </div>
                </article>
              ))}
              {!shown.length && <p className="py-10 text-center text-stone-500">কোনো অর্ডার নেই</p>}
            </div>
          </>
        )}

        {tab === "leads" && (
          <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-stone-200">
            <p className="p-4 text-sm text-stone-600">যারা নম্বর দিয়ে অর্ডার সম্পন্ন করেননি — কল করে ফলো-আপ করুন।</p>
            <table className="w-full text-sm">
              <thead className="bg-stone-100 text-left">
                <tr><th className="p-3">সময়</th><th className="p-3">নাম</th><th className="p-3">নম্বর</th><th className="p-3">জেলা</th><th className="p-3">প্রোডাক্ট</th><th className="p-3"></th></tr>
              </thead>
              <tbody>
                {openLeads.map((l) => (
                  <tr key={l.id} className="border-t">
                    <td className="p-3 whitespace-nowrap">{fmtDate(l.updatedAt)}</td>
                    <td className="p-3">{l.name || "—"}</td>
                    <td className="p-3"><a href={`tel:${l.phone}`} className="font-semibold text-leaf-mid">{l.phone}</a></td>
                    <td className="p-3">{l.district || "—"}</td>
                    <td className="p-3">{l.items}</td>
                    <td className="p-3">
                      <a
                        href={customerWa(l.phone, "আসসালামু আলাইকুম, আপনি আমাদের ওয়েবসাইটে খেজুর অর্ডার করতে চেয়েছিলেন। কোনো সাহায্য লাগবে?")}
                        target="_blank"
                        rel="noopener"
                        className="rounded bg-[#25D366] px-2 py-1 text-xs font-semibold text-white"
                      >
                        হোয়াটসঅ্যাপ
                      </a>
                    </td>
                  </tr>
                ))}
                {!openLeads.length && <tr><td colSpan={6} className="p-8 text-center text-stone-500">কোনো ইনকমপ্লিট অর্ডার নেই</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {tab === "quotes" && (
          <div className="space-y-3">
            {quotes.map((x) => (
              <article key={x.id} className={`rounded-xl bg-white p-4 ring-1 ring-stone-200 ${x.handled ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-semibold">{x.name} {x.company && `· ${x.company}`} · <a href={`tel:${x.phone}`} className="text-leaf-mid">{x.phone}</a></p>
                  <span className="text-xs text-stone-500">{fmtDate(x.createdAt)}</span>
                </div>
                <p className="text-sm">ধরন: {x.kind} · পরিমাণ: {x.quantity || "—"}</p>
                {x.message && <p className="mt-1 text-sm text-stone-600">{x.message}</p>}
                <label className="mt-2 inline-flex items-center gap-1.5 text-sm">
                  <input type="checkbox" checked={x.handled} onChange={(e) => toggleQuote(x.id, e.target.checked)} /> যোগাযোগ করা হয়েছে
                </label>
              </article>
            ))}
            {!quotes.length && <p className="py-10 text-center text-stone-500">কোনো কোটেশন রিকোয়েস্ট নেই</p>}
          </div>
        )}

        {tab === "reports" && <Reports orders={orders} />}
      </div>
    </main>
  );
}

function Table({ title, rows }: { title: string; rows: [string, { count: number; total: number }][] }) {
  return (
    <div className="rounded-xl bg-white ring-1 ring-stone-200">
      <h3 className="border-b p-3 font-bold">{title}</h3>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-t first:border-t-0">
              <td className="p-2.5">{k}</td>
              <td className="p-2.5 text-right text-stone-500">{toBn(v.count)}টি</td>
              <td className="p-2.5 text-right font-semibold">{taka(v.total)}</td>
            </tr>
          ))}
          {!rows.length && <tr><td className="p-4 text-center text-stone-500">ডেটা নেই</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function Reports({ orders }: { orders: Order[] }) {
  const valid = orders.filter((o) => o.status !== "cancelled" && o.status !== "returned");
  const group = (fn: (o: Order) => string[], val: (o: Order, k: string) => number) => {
    const m = new Map<string, { count: number; total: number }>();
    for (const o of valid) {
      for (const k of fn(o)) {
        const cur = m.get(k) ?? { count: 0, total: 0 };
        cur.count += 1;
        cur.total += val(o, k);
        m.set(k, cur);
      }
    }
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total);
  };

  const byDay = group((o) => [o.createdAt.slice(0, 10)], (o) => o.total).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14);
  const byDistrict = group((o) => [o.district], (o) => o.total);
  const byProduct = group(
    (o) => [...new Set(o.lines.map((l) => l.name))],
    (o, k) => o.lines.filter((l) => l.name === k).reduce((s, l) => s + l.lineTotal, 0),
  );
  const delivered = orders.filter((o) => o.status === "delivered").length;
  const returned = orders.filter((o) => o.status === "returned").length;
  const cancelled = orders.filter((o) => o.status === "cancelled").length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["মোট অর্ডার", toBn(orders.length)],
          ["মোট বিক্রি (বাতিল/রিটার্ন বাদে)", taka(valid.reduce((s, o) => s + o.total, 0))],
          ["ডেলিভার্ড", toBn(delivered)],
          ["রিটার্ন / বাতিল", `${toBn(returned)} / ${toBn(cancelled)}`],
        ].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
            <p className="text-sm text-stone-500">{l}</p>
            <p className="mt-1 text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Table title="দৈনিক বিক্রি (শেষ ১৪ দিন)" rows={byDay} />
        <Table title="জেলাভিত্তিক বিক্রি" rows={byDistrict} />
        <Table title="প্রোডাক্টভিত্তিক বিক্রি" rows={byProduct} />
      </div>
    </div>
  );
}
