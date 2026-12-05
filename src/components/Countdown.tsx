"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { toBn } from "@/lib/format";

// রমজান কাউন্টডাউন — site.ts-এর আসল তারিখ থেকে হিসাব (ভুয়া টাইমার নয়)
export function Countdown() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!SITE.ramadanStart) return;
    const target = new Date(SITE.ramadanStart).getTime();
    const tick = () => setLeft(target - Date.now());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);

  const pill =
    "inline-flex flex-wrap items-center gap-x-2 rounded-2xl bg-gold/15 px-3.5 py-1.5 text-sm font-semibold text-gold-light ring-1 ring-gold/35 sm:rounded-full";
  if (left === null || left <= 0) {
    return <span className={pill}>সারা বছর সতেজ স্টক</span>;
  }
  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  return (
    <span className={pill}>
      🌙 রমজান আসতে বাকি আনুমানিক {toBn(days)} দিন {toBn(hours)} ঘণ্টা — আগেভাগে স্টক করুন
    </span>
  );
}
