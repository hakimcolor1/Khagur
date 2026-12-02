"use client";

import Image from "next/image";
import { useState } from "react";
import { COMBOS, PRODUCTS, type Product } from "@/lib/products";
import { taka } from "@/lib/format";
import { useCart } from "./CartContext";

function ProductCard({ p, eager = false }: { p: Product; eager?: boolean }) {
  const { add } = useCart();
  const defaultPack = p.packs.find((k) => k.id === "1kg") ?? p.packs[0];
  const [packId, setPackId] = useState(defaultPack.id);
  const pack = p.packs.find((k) => k.id === packId) ?? defaultPack;
  const off = pack.oldPrice ? Math.round(((pack.oldPrice - pack.price) / pack.oldPrice) * 100) : 0;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sand">
      <div className="relative aspect-[4/3] bg-sand">
        <Image
          src={p.image}
          alt={p.imageAlt}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
          style={p.imagePosition ? { objectPosition: p.imagePosition } : undefined}
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {!p.inStock && <span className="rounded-full bg-red-700 px-2.5 py-0.5 text-xs font-bold text-white">স্টক আউট</span>}
          {p.badge && <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-brand-dark">{p.badge}</span>}
        </div>
        {off > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-leaf-mid px-2.5 py-0.5 text-xs font-bold text-white">
            {taka(pack.oldPrice! - pack.price)} ছাড়
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-xl font-bold text-brand-dark">{p.name}</h3>
          <span className="text-xs text-stone-500">{p.nameEn}</span>
        </div>
        <p className="mt-0.5 text-sm text-stone-500">উৎস: {p.origin}</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {p.taste.map((t) => (
            <li key={t} className="rounded-full bg-cream px-2.5 py-0.5 text-[13px] font-medium text-brand">{t}</li>
          ))}
        </ul>
        <p className="mt-2 text-[15px] text-stone-600">{p.description}</p>

        {p.packs.length > 1 && (
          <fieldset className="mt-3">
            <legend className="sr-only">প্যাক সাইজ</legend>
            <div className="flex flex-wrap gap-2">
              {p.packs.map((k) => (
                <button
                  type="button"
                  key={k.id}
                  onClick={() => setPackId(k.id)}
                  aria-pressed={k.id === packId}
                  className={`min-h-10 rounded-lg border-2 px-3 text-sm font-semibold transition ${
                    k.id === packId ? "border-leaf-mid bg-leaf-mid/10 text-leaf" : "border-sand text-stone-600 hover:border-gold"
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-leaf">{taka(pack.price)}</span>
            {pack.oldPrice && <s className="text-stone-400">{taka(pack.oldPrice)}</s>}
            <span className="text-sm text-stone-500">/ {pack.label}</span>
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
          {PRODUCTS.map((p, i) => (
            <ProductCard key={p.id} p={p} eager={i < 2} />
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
