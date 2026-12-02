"use client";

import { useState } from "react";
import { normalizePhone } from "@/lib/format";

export function QuoteForm() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    if (!data.name || data.name.trim().length < 2) return setError("আপনার নাম লিখুন।");
    if (!normalizePhone(data.phone ?? "")) return setError("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
    setError("");
    setState("sending");
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.message || "error");
      setState("done");
    } catch (err) {
      setError(err instanceof Error && err.message !== "error" ? err.message : "পাঠানো যায়নি, আবার চেষ্টা করুন।");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="grid place-items-center rounded-2xl bg-white p-8 text-center ring-1 ring-sand">
        <div>
          <p className="text-2xl font-bold text-leaf">ধন্যবাদ!</p>
          <p className="mt-2 text-stone-700">আপনার রিকোয়েস্ট পেয়েছি। ২৪ ঘণ্টার মধ্যে কোটেশনসহ যোগাযোগ করা হবে।</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-sand md:p-7">
      <h3 className="text-xl font-bold text-brand-dark">বাল্ক / কর্পোরেট কোটেশন নিন</h3>
      <p className="mt-1 text-sm text-stone-600">ফর্ম পূরণ করুন, আমরা সেরা দাম জানিয়ে দেব।</p>
      <div className="mt-5 grid gap-3">
        <label className="grid gap-1">
          <span className="text-sm font-semibold">নাম *</span>
          <input name="name" className="field" autoComplete="name" />
        </label>
        <label className="grid gap-1">
          <span className="text-sm font-semibold">মোবাইল নম্বর *</span>
          <input name="phone" className="field" inputMode="tel" autoComplete="tel" placeholder="০১XXXXXXXXX" />
        </label>
        <label className="grid gap-1">
          <span className="text-sm font-semibold">প্রতিষ্ঠানের নাম (ঐচ্ছিক)</span>
          <input name="company" className="field" autoComplete="organization" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1">
            <span className="text-sm font-semibold">ধরন</span>
            <select name="kind" className="field">
              <option>গিফট বক্স</option>
              <option>কর্পোরেট গিফট</option>
              <option>হোলসেল / বাল্ক</option>
              <option>ইফতার আয়োজন</option>
            </select>
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-semibold">পরিমাণ</span>
            <input name="quantity" className="field" placeholder="যেমন: ৫০ কেজি" />
          </label>
        </div>
        <label className="grid gap-1">
          <span className="text-sm font-semibold">বিস্তারিত (ঐচ্ছিক)</span>
          <textarea name="message" rows={3} className="field" placeholder="কোন খেজুর, কবে লাগবে, কাস্টম বক্স লাগবে কিনা…" />
        </label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
        <button type="submit" disabled={state === "sending"} className="btn btn-gold w-full disabled:opacity-60">
          {state === "sending" ? "পাঠানো হচ্ছে…" : "কোটেশন রিকোয়েস্ট পাঠান"}
        </button>
      </div>
    </form>
  );
}
