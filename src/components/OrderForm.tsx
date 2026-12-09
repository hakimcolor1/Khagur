'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './CartContext';
import { Icon } from './Icon';
import { ALL_PRODUCTS, findProduct } from '@/lib/products';
import { DISTRICTS, DISTRICT_NAMES } from '@/lib/locations';
import {
  ADVANCE_AMOUNT,
  ADVANCE_REQUIRED_MIN,
  calculate,
  DELIVERY,
  FREE_DELIVERY_MIN,
} from '@/lib/pricing';
import { normalizePhone, taka, toBn } from '@/lib/format';
import { SITE } from '@/lib/site';
import { getUtm, track } from '@/lib/track';

type Method = 'cod' | 'bkash' | 'nagad' | 'rocket';
const METHODS: { id: Method; label: string; hint: string }[] = [
  { id: 'cod', label: 'ক্যাশ অন ডেলিভারি', hint: 'পণ্য হাতে পেয়ে টাকা দিন' },
  { id: 'bkash', label: 'বিকাশ', hint: SITE.payment.bkash },
  { id: 'nagad', label: 'নগদ', hint: SITE.payment.nagad },
  { id: 'rocket', label: 'রকেট', hint: SITE.payment.rocket },
];

type Errors = Partial<
  Record<
    | 'name'
    | 'phone'
    | 'address'
    | 'district'
    | 'thana'
    | 'items'
    | 'trxId'
    | 'advanceTrxId',
    string
  >
>;

export function OrderForm() {
  const router = useRouter();
  const { items, update, remove, addLine, clear } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [thana, setThana] = useState('');
  const [note, setNote] = useState('');
  const [giftWrap, setGiftWrap] = useState(false);
  const [method, setMethod] = useState<Method>('cod');
  const [trxId, setTrxId] = useState('');
  const [advanceTrxId, setAdvanceTrxId] = useState('');
  const [hp, setHp] = useState(''); // honeypot
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totals = useMemo(
    () => calculate(items, district, thana),
    [items, district, thana]
  );
  const thanas = district ? DISTRICTS[district] : [];

  // ---------- InitiateCheckout (একবার) ----------
  const started = useRef(false);
  function onStart() {
    if (started.current) return;
    started.current = true;
    track('InitiateCheckout', {
      value: totals.total,
      num_items: totals.lines.length,
    });
  }

  // ---------- ইনকমপ্লিট অর্ডার ক্যাপচার ----------
  const orderedPhone = useRef(''); // যে নম্বর থেকে এইমাত্র অর্ডার হলো, সেটা আর লিড হিসেবে যাবে না
  const leadRef = useRef({ phone: '', name: '', district: '', items: '' });
  const itemsText = totals.lines
    .map((l) => `${l.name} ${l.packLabel} x${l.qty}`)
    .join(', ');
  useEffect(() => {
    leadRef.current = { phone, name, district, items: itemsText };
  }, [phone, name, district, itemsText]);
  const lastSentLead = useRef('');

  function sendLead(beacon = false) {
    const data = leadRef.current;
    const p = normalizePhone(data.phone);
    if (!p || p === orderedPhone.current) return;
    const payload = JSON.stringify(data);
    if (payload === lastSentLead.current) return;
    lastSentLead.current = payload;
    if (beacon && navigator.sendBeacon) {
      navigator.sendBeacon(
        '/api/leads',
        new Blob([payload], { type: 'application/json' })
      );
    } else {
      fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') sendLead(true);
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
    };
  }, []);

  // ---------- ভ্যালিডেশন ----------
  function validate(): Errors {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = 'আপনার নাম লিখুন';
    if (!normalizePhone(phone))
      e.phone = 'সঠিক ১১ ডিজিটের নম্বর দিন (০১৩–০১৯ দিয়ে শুরু)';
    if (address.trim().length < 8)
      e.address = 'বাড়ি/রোড/এলাকাসহ সম্পূর্ণ ঠিকানা লিখুন';
    if (!district) e.district = 'জেলা নির্বাচন করুন';
    if (!thana) e.thana = 'থানা/উপজেলা নির্বাচন করুন';
    if (!totals.lines.length) e.items = 'অন্তত একটি প্রোডাক্ট নির্বাচন করুন';
    if (method !== 'cod' && trxId.trim().length < 6)
      e.trxId = 'ট্রানজ্যাকশন আইডি দিন';
    if (
      method === 'cod' &&
      totals.advanceRequired &&
      advanceTrxId.trim().length < 6
    ) {
      e.advanceTrxId = 'অগ্রিম ডেলিভারি চার্জের ট্রানজ্যাকশন আইডি দিন';
    }
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          address,
          district,
          thana,
          note,
          giftWrap,
          paymentMethod: method,
          trxId,
          advanceTrxId,
          items,
          utm: getUtm(),
          website: hp,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok)
        throw new Error(json.message || 'অর্ডার করা যায়নি।');
      orderedPhone.current = normalizePhone(phone) ?? '';
      sessionStorage.setItem(
        'lastOrder',
        JSON.stringify({
          id: json.id,
          duplicate: Boolean(json.duplicate),
          name,
          phone: normalizePhone(phone),
          district,
          thana,
          method,
          lines: totals.lines.map((l) => ({
            name: l.name,
            pack: l.packLabel,
            qty: l.qty,
            total: l.lineTotal,
            productId: l.productId,
          })),
          subtotal: totals.subtotal,
          discount: totals.discount,
          delivery: totals.delivery,
          total: json.total ?? totals.total,
        })
      );
      router.push(`/thank-you?id=${encodeURIComponent(json.id)}`);
      // Next.js আগের পেজের অবস্থা মনে রাখে — ফিরে এলে যেন নতুন অর্ডার করা যায়।
      // নাম/নম্বর/ঠিকানা রাখা হলো (আবার অর্ডারে সুবিধা), বাকি সব রিসেট।
      clear();
      setNote('');
      setGiftWrap(false);
      setMethod('cod');
      setTrxId('');
      setAdvanceTrxId('');
      setErrors({});
      setSubmitting(false);
      started.current = false;
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'অর্ডার করা যায়নি।');
      setSubmitting(false);
    }
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p className="mt-1 text-sm font-semibold text-red-700">{errors[k]}</p>
    ) : null;

  const toFree = FREE_DELIVERY_MIN - (totals.subtotal - totals.discount);
  const payNumber =
    method === 'cod' ? SITE.payment.bkash : SITE.payment[method];

  return (
    <section
      id="order"
      className="section scroll-mt-16 bg-sand/40"
    >
      <div className="container-x">
        <div className="text-center">
          <span className="eyebrow">অর্ডার ফর্ম</span>
          <h2 className="heading mt-3">অর্ডার করুন</h2>
          <p className="mt-2 text-stone-600">
            অর্ডারের পর আমরা কল করে কনফার্ম করব। টাকা দেবেন পণ্য হাতে পেয়ে।
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          onFocus={onStart}
          noValidate
          className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]"
        >
          {/* ---------- বাম: তথ্য ---------- */}
          <div className="space-y-6">
            {/* প্রোডাক্ট */}
            <fieldset className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sand md:p-6">
              <legend className="sr-only">প্রোডাক্ট</legend>
              <h3 className="text-lg font-bold text-brand-dark">
                প্রোডাক্ট ও পরিমাণ
              </h3>
              <div className="mt-4 space-y-3" data-field="items" tabIndex={-1}>
                {items.map((it, i) => {
                  const p = findProduct(it.productId);
                  return (
                    <div
                      key={i}
                      className="grid grid-cols-[1fr_auto] gap-2 rounded-xl bg-cream p-3 sm:grid-cols-[1.4fr_1fr_auto_auto] sm:items-center"
                    >
                      <select
                        aria-label="প্রোডাক্ট"
                        className="field col-span-2 sm:col-span-1"
                        value={it.productId}
                        onChange={(e) => {
                          const np = findProduct(e.target.value);
                          update(i, {
                            productId: e.target.value,
                            packId:
                              np?.packs.find((k) => k.id === '1kg')?.id ??
                              np?.packs[0].id ??
                              '',
                          });
                        }}
                      >
                        {ALL_PRODUCTS.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.name}
                            {x.inStock ? '' : ' (প্রি-অর্ডার)'}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="প্যাক সাইজ"
                        className="field"
                        value={it.packId}
                        onChange={(e) => update(i, { packId: e.target.value })}
                      >
                        {p?.packs.map((k) => (
                          <option key={k.id} value={k.id}>
                            {k.label} — {taka(k.price)}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center rounded-lg border-[1.5px] border-[#d9c7a8] bg-white">
                        <button
                          type="button"
                          aria-label="কমান"
                          onClick={() =>
                            update(i, { qty: Math.max(1, it.qty - 1) })
                          }
                          className="grid size-11 place-items-center text-brand"
                        >
                          <Icon name="minus" className="size-4" />
                        </button>
                        <span
                          className="w-7 text-center font-bold"
                          aria-live="polite"
                        >
                          {toBn(it.qty)}
                        </span>
                        <button
                          type="button"
                          aria-label="বাড়ান"
                          onClick={() =>
                            update(i, { qty: Math.min(50, it.qty + 1) })
                          }
                          className="grid size-11 place-items-center text-brand"
                        >
                          <Icon name="plus" className="size-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label="মুছে ফেলুন"
                        onClick={() => remove(i)}
                        className="col-start-2 row-start-2 grid size-11 place-items-center justify-self-end rounded-lg text-stone-500 hover:bg-red-50 hover:text-red-700 sm:col-start-auto sm:row-start-auto"
                      >
                        <Icon name="x" className="size-5" />
                      </button>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={addLine}
                  className="flex items-center gap-1.5 text-[15px] font-semibold text-leaf-mid hover:underline"
                >
                  <Icon name="plus" className="size-4" /> আরেকটি প্রোডাক্ট যোগ
                  করুন
                </button>
                {err('items')}
              </div>
            </fieldset>

            {/* ঠিকানা */}
            <fieldset className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sand md:p-6">
              <legend className="sr-only">আপনার তথ্য</legend>
              <h3 className="text-lg font-bold text-brand-dark">আপনার তথ্য</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-sm font-semibold">আপনার নাম *</span>
                  <input
                    data-field="name"
                    className="field"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    placeholder="যেমন: মোঃ রহিম"
                  />
                  {err('name')}
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-semibold">মোবাইল নম্বর *</span>
                  <input
                    data-field="phone"
                    className="field"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onBlur={() => sendLead()}
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={16}
                    aria-invalid={Boolean(errors.phone)}
                    placeholder="০১XXXXXXXXX"
                  />
                  {err('phone')}
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-semibold">জেলা *</span>
                  <select
                    data-field="district"
                    className="field"
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      setThana('');
                    }}
                    aria-invalid={Boolean(errors.district)}
                  >
                    <option value="">জেলা নির্বাচন করুন</option>
                    {DISTRICT_NAMES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  {err('district')}
                </label>
                <label className="grid gap-1">
                  <span className="text-sm font-semibold">থানা / উপজেলা *</span>
                  <select
                    data-field="thana"
                    className="field"
                    value={thana}
                    onChange={(e) => setThana(e.target.value)}
                    disabled={!district}
                    aria-invalid={Boolean(errors.thana)}
                  >
                    <option value="">
                      {district
                        ? 'থানা/উপজেলা নির্বাচন করুন'
                        : 'আগে জেলা নির্বাচন করুন'}
                    </option>
                    {thanas.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  {err('thana')}
                </label>
                <label className="grid gap-1 sm:col-span-2">
                  <span className="text-sm font-semibold">
                    সম্পূর্ণ ঠিকানা *
                  </span>
                  <textarea
                    data-field="address"
                    className="field"
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    autoComplete="street-address"
                    aria-invalid={Boolean(errors.address)}
                    placeholder="বাড়ি নং, রোড, এলাকা, কাছের পরিচিত জায়গা"
                  />
                  {err('address')}
                </label>
                <label className="grid gap-1 sm:col-span-2">
                  <span className="text-sm font-semibold">
                    অর্ডার নোট (ঐচ্ছিক)
                  </span>
                  <input
                    className="field"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="যেমন: বিকেলে ডেলিভারি দিলে ভালো হয়"
                  />
                </label>
                <label className="flex items-center gap-2.5 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="size-5 accent-leaf-mid"
                  />
                  <span className="text-[15px]">
                    গিফট র‍্যাপ করে দিন (ফ্রি)
                  </span>
                </label>
                <input
                  type="text"
                  name="website"
                  value={hp}
                  onChange={(e) => setHp(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />
              </div>
            </fieldset>

            {/* পেমেন্ট */}
            <fieldset className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sand md:p-6">
              <legend className="sr-only">পেমেন্ট</legend>
              <h3 className="text-lg font-bold text-brand-dark">
                পেমেন্ট পদ্ধতি
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
                {METHODS.map((m) => (
                  <label
                    key={m.id}
                    className={`cursor-pointer rounded-xl border-2 p-3 text-center transition ${
                      method === m.id
                        ? 'border-leaf-mid bg-leaf-mid/10'
                        : 'border-sand hover:border-gold'
                    }`}
                  >
                    <input
                      type="radio"
                      name="pay"
                      value={m.id}
                      checked={method === m.id}
                      onChange={() => setMethod(m.id)}
                      className="sr-only"
                    />
                    <span className="block font-bold text-brand-dark">
                      {m.label}
                    </span>
                    {m.id === 'cod' && (
                      <span className="block text-xs text-stone-500">
                        {m.hint}
                      </span>
                    )}
                  </label>
                ))}
              </div>

              {method !== 'cod' && (
                <div className="mt-4 rounded-xl bg-cream p-4 text-[15px]">
                  <p>
                    <b>{METHODS.find((m) => m.id === method)?.label}</b> নম্বর{' '}
                    <b className="font-mono">{payNumber}</b> (
                    {SITE.payment.accountType})-এ মোট{' '}
                    <b>{taka(totals.total)}</b> “Send Money” করে ট্রানজ্যাকশন
                    আইডি নিচে দিন।
                  </p>
                  <label className="mt-3 grid gap-1">
                    <span className="text-sm font-semibold">
                      ট্রানজ্যাকশন আইডি (TrxID) *
                    </span>
                    <input
                      data-field="trxId"
                      className="field font-mono uppercase"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      aria-invalid={Boolean(errors.trxId)}
                      placeholder="যেমন: 9A7B6C5D4E"
                    />
                    {err('trxId')}
                  </label>
                </div>
              )}

              {method === 'cod' && totals.advanceRequired && (
                <div className="mt-4 rounded-xl border border-gold/50 bg-gold/10 p-4 text-[15px]">
                  <p>
                    {taka(ADVANCE_REQUIRED_MIN)}+ অর্ডারে ফেক অর্ডার ঠেকাতে
                    মাত্র <b>{taka(ADVANCE_AMOUNT)}</b> বিকাশ{' '}
                    <b className="font-mono">{SITE.payment.bkash}</b>-এ অগ্রিম
                    পাঠান। বাকি {taka(totals.total - ADVANCE_AMOUNT)} ডেলিভারির
                    সময়।
                  </p>
                  <label className="mt-3 grid gap-1">
                    <span className="text-sm font-semibold">
                      অগ্রিমের ট্রানজ্যাকশন আইডি *
                    </span>
                    <input
                      data-field="advanceTrxId"
                      className="field font-mono uppercase"
                      value={advanceTrxId}
                      onChange={(e) => setAdvanceTrxId(e.target.value)}
                      aria-invalid={Boolean(errors.advanceTrxId)}
                    />
                    {err('advanceTrxId')}
                  </label>
                </div>
              )}
            </fieldset>
          </div>

          {/* ---------- ডান: অর্ডার সামারি ---------- */}
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-2xl bg-white p-5 shadow-md ring-1 ring-sand">
              <h3 className="text-lg font-bold text-brand-dark">
                অর্ডার সামারি
              </h3>
              <ul className="mt-3 divide-y divide-sand text-[15px]">
                {totals.lines.map((l, i) => (
                  <li key={i} className="flex justify-between gap-3 py-2">
                    <span>
                      {l.name}{' '}
                      <span className="text-stone-500">
                        ({l.packLabel} × {toBn(l.qty)})
                      </span>
                      {l.preorder && (
                        <span className="ml-1 text-xs font-bold text-red-700">
                          প্রি-অর্ডার
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-semibold">
                      {taka(l.lineTotal)}
                    </span>
                  </li>
                ))}
                {!totals.lines.length && (
                  <li className="py-2 text-stone-500">কোনো প্রোডাক্ট নেই</li>
                )}
              </ul>
              <dl className="mt-3 space-y-1.5 border-t border-sand pt-3 text-[15px]">
                <div className="flex justify-between">
                  <dt>সাবটোটাল</dt>
                  <dd>{taka(totals.subtotal)}</dd>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-leaf-mid">
                    <dt>পরিমাণ ছাড় ({toBn(totals.discountPercent)}%)</dt>
                    <dd>−{taka(totals.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt>
                    ডেলিভারি চার্জ
                    {totals.zone && (
                      <span className="block text-xs text-stone-500">
                        {DELIVERY[totals.zone].label} ·{' '}
                        {DELIVERY[totals.zone].time}
                      </span>
                    )}
                  </dt>
                  <dd>
                    {!totals.zone ? (
                      <span className="text-sm text-stone-500">
                        জেলা/থানা দিন
                      </span>
                    ) : totals.freeDelivery ? (
                      <span className="font-semibold text-leaf-mid">ফ্রি</span>
                    ) : (
                      taka(totals.delivery)
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-sand pt-2 text-xl font-bold text-brand-dark">
                  <dt>মোট</dt>
                  <dd>{taka(totals.total)}</dd>
                </div>
              </dl>
              {toFree > 0 && totals.lines.length > 0 && (
                <p className="mt-3 rounded-lg bg-leaf-mid/10 px-3 py-2 text-sm text-leaf">
                  আর মাত্র {taka(toFree)} এর অর্ডার করলে ডেলিভারি ফ্রি!
                </p>
              )}

              {serverError && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
                >
                  {serverError}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary mt-4 w-full text-lg disabled:opacity-60"
              >
                {submitting
                  ? 'অর্ডার হচ্ছে…'
                  : `অর্ডার কনফার্ম করুন · ${taka(totals.total)}`}
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-stone-500">
                <Icon name="shield" className="size-4" /> আপনার তথ্য শুধু
                ডেলিভারির কাজে ব্যবহার হবে
              </p>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
