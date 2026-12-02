"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { toBn } from "@/lib/format";

type Recent = { district: string; product: string; at: string };

function ago(iso: string) {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `${toBn(m)} মিনিট আগে`;
  const h = Math.round(m / 60);
  return `${toBn(h)} ঘণ্টা আগে`;
}

// শুধু আসল অর্ডার থেকে "সম্প্রতি কেউ অর্ডার করেছেন" — কোনো অর্ডার না থাকলে কিছুই দেখায় না
export function SocialProof() {
  const [list, setList] = useState<Recent[]>([]);
  const [idx, setIdx] = useState(-1);

  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      fetch("/api/recent")
        .then((r) => r.json())
        .then((d) => alive && setList(d.recent ?? []))
        .catch(() => {});
    }, 8000);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!list.length) return;
    let i = 0;
    const show = () => {
      setIdx(i % list.length);
      i++;
      setTimeout(() => setIdx(-1), 6000);
    };
    show();
    const t = setInterval(show, 30000);
    return () => clearInterval(t);
  }, [list]);

  const item = idx >= 0 ? list[idx] : null;
  if (!item) return null;

  return (
    <div
      role="status"
      className="no-print animate-slide-up fixed bottom-24 left-3 z-40 flex max-w-[300px] items-center gap-3 rounded-xl bg-white p-3 pr-4 shadow-xl ring-1 ring-sand md:bottom-6 md:left-6"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf-mid/10 text-leaf-mid">
        <Icon name="check" className="size-5" />
      </span>
      <p className="text-sm leading-snug">
        <b>{item.district}</b> থেকে একজন <b>{item.product}</b> অর্ডার করেছেন
        <span className="block text-xs text-stone-500">{ago(item.at)}</span>
      </p>
    </div>
  );
}
