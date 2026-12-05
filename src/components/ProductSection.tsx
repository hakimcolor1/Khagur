'use client';

import Image from 'next/image';
import { useState } from 'react';
import { COMBOS, PRODUCTS, type Product } from '@/lib/products';
import { QTY_DISCOUNTS } from '@/lib/pricing';
import { taka, toBn } from '@/lib/format';
import { telLink, whatsappLink } from '@/lib/site';
import { useCart } from './CartContext';
import { Icon, WhatsAppIcon } from './Icon';

/** ১ কেজি প্যাকের দাম (না থাকলে প্রথম প্যাক) — ফিল্টারের জন্য */
const kgPrice = (p: Product) =>
  (p.packs.find((k) => k.id === '1kg') ?? p.packs[0]).price;

// ফিল্টারগুলো প্রোডাক্টের আসল দাম ও স্বাদের মাপ থেকে নিজে থেকেই হিসাব হয় —
// products.ts-এ দাম বা স্বাদ বদলালে ফিল্টারও বদলে যাবে।
const FILTERS: { id: string; label: string; test: (p: Product) => boolean }[] =
  [
    { id: 'all', label: 'সব খেজুর', test: () => true },
    { id: 'premium', label: 'প্রিমিয়াম', test: (p) => kgPrice(p) >= 1200 },
    { id: 'soft', label: 'নরম খেজুর', test: (p) => (p.softness ?? 0) >= 4 },
    {
      id: 'less-sweet',
      label: 'কম মিষ্টি',
      test: (p) => (p.sweetness ?? 5) <= 2,
    },
    { id: 'budget', label: 'সাশ্রয়ী', test: (p) => kgPrice(p) <= 1000 },
  ];

const MAX_QTY = 50;

/* ---------- প্রোডাক্ট কার্ড ---------- */
function ProductCard({ p, index }: { p: Product; index: number }) {
  const { add } = useCart();
  const defaultPack = p.packs.find((k) => k.id === '1kg') ?? p.packs[0];
  const [packId, setPackId] = useState(defaultPack.id);
  const [qty, setQty] = useState(1);
  const pack = p.packs.find((k) => k.id === packId) ?? defaultPack;

  const save = pack.oldPrice ? pack.oldPrice - pack.price : 0;
  const offPct = pack.oldPrice ? Math.round((save / pack.oldPrice) * 100) : 0;
  const isSingle = p.kind === 'single';

  // পরিমাণ ছাড়ের ইঙ্গিত — শুধু একক খেজুরে। আসল হিসাব অর্ডার ফর্মে পুরো কার্ট মিলিয়ে হয়।
  const grams = pack.grams * qty;
  const tier = isSingle
    ? QTY_DISCOUNTS.find((d) => grams >= d.minGrams)
    : undefined;
  const nextTier =
    isSingle && !tier
      ? [...QTY_DISCOUNTS].reverse().find((d) => d.minGrams > grams)
      : undefined;

  function order() {
    add(p.id, pack.id, qty);
    setQty(1);
  }

  return (
    <article
      className="animate-card-in group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_2px_10px_-4px_rgb(63_36_16/0.12)] ring-1 ring-sand transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-20px_rgb(63_36_16/0.4)] hover:ring-gold/50"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
    >
      {/* ---------- ছবি ও ওভারলে ---------- */}
      <div className="relative aspect-16/10 overflow-hidden bg-sand sm:aspect-4/3">
        <Image
          src={p.image}
          alt={p.imageAlt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={`object-cover transition duration-700 ease-out group-hover:scale-[1.06] ${p.inStock ? '' : 'grayscale-[40%]'}`}
          style={
            p.imagePosition ? { objectPosition: p.imagePosition } : undefined
          }
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {p.badge ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-linear-to-r from-gold-light to-gold px-2.5 py-1 text-xs font-bold text-brand-dark shadow-md">
              <Icon name="sparkle" className="size-3.5" filled />
              {p.badge}
            </span>
          ) : (
            <span />
          )}
          {offPct > 0 && (
            <span className="rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow-md">
              {toBn(offPct)}% ছাড়
            </span>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">
              {p.nameEn}
            </p>
            <h3 className="font-display text-[1.45rem] font-bold leading-tight drop-shadow-sm">
              {p.name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-[13px] text-white/85">
              <Icon name="pin" className="size-3.5 shrink-0" />
              <span className="truncate">{p.origin}</span>
            </p>
          </div>
          {p.inStock ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-leaf shadow">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf-mid opacity-70 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-leaf-mid" />
              </span>
              স্টকে আছে
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-red-700 px-2.5 py-1 text-xs font-bold text-white shadow">
              স্টক আউট
            </span>
          )}
        </div>
      </div>

      {/* ---------- তথ্য ---------- */}
      <div className="flex flex-1 flex-col p-4 lg:p-5">
        {isSingle ? (
          <>
            <ul className="flex flex-wrap gap-1.5" aria-label="স্বাদ">
              {p.taste.map((t) => (
                <li
                  key={t}
                  className="rounded-full bg-cream px-2.5 py-0.5 text-[13px] font-medium text-brand ring-1 ring-sand"
                >
                  {t}
                </li>
              ))}
            </ul>
            {p.sweetness && p.softness ? null : null}
          </>
        ) : (
          <div className="rounded-2xl bg-cream/70 px-3.5 py-3">
            <p className="text-xs font-semibold text-stone-500">
              বক্সে যা থাকছে
            </p>
            <ul className="mt-1.5 grid gap-1">
              {p.taste.map((t) => (
                <li
                  key={t}
                  className="flex items-center gap-2 text-[15px] font-medium text-brand-dark"
                >
                  <Icon
                    name="check"
                    className="size-4 shrink-0 text-leaf-mid"
                  />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-3 text-[15px] leading-relaxed text-stone-600">
          {p.description}
        </p>

        {/* প্যাক সাইজ — প্রতিটির দামসহ */}
        {p.packs.length > 1 && (
          <fieldset className="mt-4">
            <legend className="mb-1.5 text-xs font-semibold text-stone-500">
              প্যাক সাইজ
            </legend>
            <div
              className={`grid gap-1.5 ${p.packs.length >= 4 ? 'grid-cols-4' : 'grid-cols-2'}`}
            >
              {p.packs.map((k) => {
                const active = k.id === packId;
                return (
                  <button
                    type="button"
                    key={k.id}
                    onClick={() => setPackId(k.id)}
                    aria-pressed={active}
                    className={`flex min-h-13 flex-col items-center justify-center rounded-xl border-2 px-0.5 py-1 leading-tight transition ${
                      active
                        ? 'border-leaf-mid bg-leaf-mid/[0.07] text-leaf shadow-sm'
                        : 'border-sand bg-white text-stone-700 hover:border-gold'
                    }`}
                  >
                    <span className="whitespace-nowrap text-[13px] font-bold">
                      {k.label}
                    </span>
                    <span
                      className={`whitespace-nowrap text-[11px] ${active ? 'font-semibold text-leaf-mid' : 'text-stone-500'}`}
                    >
                      {taka(k.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-auto pt-4">
          {/* দাম */}
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[1.75rem] font-bold leading-none text-leaf">
                  {taka(pack.price)}
                </span>
                {pack.oldPrice && (
                  <s className="text-[15px] text-stone-400">
                    {taka(pack.oldPrice)}
                  </s>
                )}
              </div>
              <p className="mt-1 text-[13px] text-stone-500">
                প্রতি {pack.label}
              </p>
            </div>
            {save > 0 && (
              <span className="shrink-0 rounded-lg bg-red-50 px-2.5 py-1 text-[13px] font-bold text-red-700 ring-1 ring-red-100">
                সাশ্রয় {taka(save)}
              </span>
            )}
          </div>

          {/* পরিমাণ ছাড়ের ইঙ্গিত */}
          {tier ? (
            <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-leaf-mid/10 px-2.5 py-1.5 text-[13px] font-semibold text-leaf">
              <Icon name="tag" className="size-4 shrink-0" />
              অর্ডারে আরও {toBn(tier.percent)}% ছাড় —{' '}
              {taka(Math.round((pack.price * qty * tier.percent) / 100))} কম
            </p>
          ) : nextTier ? (
            <p className="mt-3 flex items-center gap-1.5 text-[13px] text-stone-500">
              <Icon name="tag" className="size-4 shrink-0 text-gold" />
              {toBn(nextTier.minGrams / 1000)} কেজি বা বেশি নিলে{' '}
              {toBn(nextTier.percent)}% ছাড়
            </p>
          ) : null}

          {/* পরিমাণ ও অর্ডার */}
          <div className="mt-3 flex gap-2">
            <div className="flex shrink-0 items-center rounded-xl bg-cream ring-1 ring-sand">
              <button
                type="button"
                aria-label="পরিমাণ কমান"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid size-11 place-items-center rounded-l-xl text-brand transition hover:bg-sand disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <Icon name="minus" className="size-4" />
              </button>
              <span
                className="w-6 text-center text-lg font-bold text-brand-dark"
                aria-live="polite"
                aria-label={`পরিমাণ ${toBn(qty)}`}
              >
                {toBn(qty)}
              </span>
              <button
                type="button"
                aria-label="পরিমাণ বাড়ান"
                disabled={qty >= MAX_QTY}
                onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                className="grid size-11 place-items-center rounded-r-xl text-brand transition hover:bg-sand disabled:opacity-30"
              >
                <Icon name="plus" className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={order}
              className={`btn min-w-0 flex-1 px-3 ${p.inStock ? 'btn-primary' : 'btn-gold'}`}
            >
              <Icon name="cart" className="size-5 shrink-0 sm:max-md:hidden" />
              <span className="truncate">
                {p.inStock ? 'অর্ডার করুন' : 'প্রি-অর্ডার করুন'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------- "কোনটা নেব?" কার্ড ---------- */
function HelpTile() {
  return (
    <aside className="hero-bg col-span-full flex flex-col items-start gap-4 overflow-hidden rounded-2xl p-6 text-white sm:flex-row sm:items-center sm:justify-between md:p-8">
      <div>
        <h3 className="font-display text-xl font-bold">
          কোন খেজুর নেবেন বুঝতে পারছেন না?
        </h3>
        <p className="mt-1 text-white/75">
          হোয়াটসঅ্যাপে জানান — নরম না শক্ত, কম না বেশি মিষ্টি। আমরা আপনার পছন্দ
          অনুযায়ী বেছে দেব।
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-3">
        <a
          href={whatsappLink(
            'আসসালামু আলাইকুম, কোন খেজুর নেব বুঝতে পারছি না — একটু সাহায্য করবেন?'
          )}
          target="_blank"
          rel="noopener"
          className="btn bg-[#25D366] text-white hover:brightness-95"
        >
          <WhatsAppIcon className="size-5" /> হোয়াটসঅ্যাপ
        </a>
        <a href={telLink} className="btn btn-ghost-light">
          <Icon name="phone" className="size-5" /> কল করুন
        </a>
      </div>
    </aside>
  );
}

/* ---------- সেকশন ---------- */
export function ProductSection() {
  const [filter, setFilter] = useState('all');
  const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
  const list = PRODUCTS.filter(active.test);

  return (
    <section id="products" className="section">
      <div className="container-x">
        <div className="text-center">
          <h2 className="heading">পছন্দের খেজুর বেছে নিন</h2>
          <p className="mx-auto mt-3 max-w-xl text-stone-600">
            প্যাক সাইজ ও পরিমাণ বেছে “অর্ডার করুন” চাপুন — অর্ডার ফর্মে চলে
            যাবে।
          </p>
        </div>

        {/* ফিল্টার — মোবাইলে পাশে স্ক্রল হয় */}
        <div
          role="group"
          aria-label="খেজুর বাছাই"
          className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
        >
          {FILTERS.map((f) => {
            const n = PRODUCTS.filter(f.test).length;
            if (!n) return null;
            const on = f.id === filter;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.id)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition ${
                  on
                    ? 'bg-brand-dark text-white shadow-md'
                    : 'bg-white text-brand ring-1 ring-sand hover:ring-gold'
                }`}
              >
                {f.label}
                <span
                  className={`grid min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold leading-6 ${
                    on ? 'bg-gold text-brand-dark' : 'bg-cream text-stone-500'
                  }`}
                >
                  {toBn(n)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {list.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
          <HelpTile />
        </div>

        <div id="combo" className="mt-16 md:mt-20">
          <h2 className="heading">কম্বো ও গিফট অফার</h2>
          <p className="mt-3 max-w-xl text-stone-600">
            বাছাই করা খেজুর এক বক্সে — ইফতার, পরিবার ও উপহারের জন্য।
          </p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {COMBOS.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
