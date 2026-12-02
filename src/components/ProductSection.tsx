"use client";

import Image from "next/image";
import { useState } from "react";
import { COMBOS, PRODUCTS, type Product } from "@/lib/products";
import { taka } from "@/lib/format";
import { useCart } from "./CartContext";

function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const defaultPack = p.packs.find((k) => k.id === "1kg") ?? p.packs[0];
  const [packId, setPackId] = useState(defaultPack.id);
  const pack = p.packs.find((k) => k.id === packId) ?? defaultPack;
  const off = pack.oldPrice ? Math.round(((pack.oldPrice - pack.price) / pack.oldPrice) * 100) : 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sand">
      {/* মোবাইলে: বামে ছবি, ডানে তথ্য (কম স্ক্রল) · বড় স্ক্রিনে: উপরে ছবি */}
      <div className="grid grid-cols-[112px_1fr] gap-3 p-3 sm:block sm:p-0">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-sand sm:aspect-[4/3] sm:rounded-none">
          <Image
            src={p.image}
            alt={p.imageAlt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 112px"
            className="object-cover"
            style={p.imagePosition ? { objectPosition: p.imagePosition } : undefined}
          />
          <div className="absolute left-1.5 top-1.5 flex flex-wrap gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
            {!p.inStock && <span className="rounded-full bg-red-700 px-2 py-0.5 text-[11px] font-bold text-white sm:px-2.5 sm:text-xs">স্টক আউট</span>}
            {p.badge && <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-brand-dark sm:px-2.5 sm:text-xs">{p.badge}</span>}
          </div>
        </div>

        <div className="min-w-0 sm:px-4 sm:pt-4">
          <h3 className="text-lg font-bold leading-snug text-brand-dark sm:text-xl">{p.name}</h3>
          <p className="text-xs text-stone-500">{p.nameEn} · {p.origin}</p>
          <ul className="mt-2 flex flex-wrap gap-1">
            {p.taste.map((t) => (
              <li key={t} className="rounded-full bg-cream px-2 py-0.5 text-[13px] font-medium text-brand">{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 sm:px-4 sm:pb-4">
        <p className="text-[15px] text-stone-600 sm:mt-2">{p.description}</p>

        {p.packs.length > 1 && (
          <fieldset className="mt-3">
            <legend className="sr-only">প্যাক সাইজ</legend>
            <div className={`grid gap-1.5 ${p.packs.length >= 4 ? "grid-cols-4" : "grid-cols-2"}`}>
              {p.packs.map((k) => (
                <button
                  type="button"
                  key={k.id}
                  onClick={() => setPackId(k.id)}
                  aria-pressed={k.id === packId}
                  className={`min-h-11 whitespace-nowrap rounded-lg border-2 px-1 text-[13px] font-semibold transition sm:text-sm ${
                    k.id === packId ? "border-leaf-mid bg-leaf-mid/10 text-leaf" : "border-sand text-stone-600 hover:border-gold"
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-auto pt-3 sm:pt-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-2xl font-bold text-leaf">{taka(pack.price)}</span>
            {pack.oldPrice && <s className="text-stone-400">{taka(pack.oldPrice)}</s>}
            <span className="text-sm text-stone-500">/ {pack.label}</span>
            {off > 0 && (
              <span className="rounded-full bg-leaf-mid/10 px-2 py-0.5 text-xs font-bold text-leaf-mid">
                {taka(pack.oldPrice! - pack.price)} ছাড়
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => add(p.id, pack.id)}
            className={`btn mt-3 w-full ${p.inStock ? "btn-primary" : "btn-gold"}`}
          >
            {p.inStock ? "অর্ডার করুন" : "প্রি-অর্ডার করুন"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductSection() {
  return (
    <section id="products" className="section">
      <div className="container-x">
        <div className="text-center">
          <span className="eyebrow">আমাদের খেজুর</span>
          <h2 className="heading mt-2">পছন্দের খেজুর বেছে নিন</h2>
          <p className="mx-auto mt-2 max-w-xl text-stone-600">
            প্যাক সাইজ বেছে “অর্ডার করুন” চাপুন — অর্ডার ফর্মে চলে যাবে।
          </p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>

        <div id="combo" className="mt-14 text-center">
          <span className="eyebrow">কম্বো ও গিফট অফার</span>
          <h2 className="heading mt-2">একসাথে নিলে আরও সাশ্রয়</h2>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COMBOS.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
