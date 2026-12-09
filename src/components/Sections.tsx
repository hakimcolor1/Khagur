import Image from 'next/image';
import Link from 'next/link';
import { Icon, MessengerIcon, WhatsAppIcon } from './Icon';
import { CartCount } from './CartCount';
import { Countdown } from './Countdown';
import { QuoteForm } from './QuoteForm';
import { SITE, telLink, whatsappLink } from '@/lib/site';
import { BENEFITS, FAQS, GALLERY, REVIEWS, WHY_US } from '@/lib/content';
import { DELIVERY, FREE_DELIVERY_MIN, QTY_DISCOUNTS } from '@/lib/pricing';
import { taka, toBn } from '@/lib/format';

/* ---------------- ১. টপ বার ---------------- */
export function TopBar() {
  return (
    <div className="bg-leaf text-[13px] text-white sm:text-sm">
      <div className="container-x flex items-center justify-between gap-2 px-4 py-2">
        <p className="flex items-center gap-1.5 whitespace-nowrap font-medium">
          <Icon name="truck" className="size-4 shrink-0" />
          <span className="sm:hidden">🚚 সারাদেশে ক্যাশ অন ডেলিভারি</span>
          <span className="hidden sm:inline">
            সারা বাংলাদেশে ক্যাশ অন ডেলিভারি · {taka(FREE_DELIVERY_MIN)}+ অর্ডারে ডেলিভারি ফ্রি
          </span>
        </p>
        <a
          href={telLink}
          className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 font-semibold hover:bg-white/25 sm:gap-1.5 sm:px-3"
        >
          <Icon name="phone" className="size-3.5 sm:size-4" />
          <span className="hidden sm:inline">হটলাইন:</span>{' '}
          {SITE.hotlineDisplay}
        </a>
      </div>
    </div>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-sand bg-cream/95 backdrop-blur">
      <div className="container-x flex items-center justify-between px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display flex size-9 items-center justify-center rounded-full bg-brand-dark text-base font-bold text-gold-light ring-2 ring-gold/30">
            খ
          </span>
          <span className="font-display text-xl font-bold text-brand-dark">
            {SITE.brand}
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-[15px] font-medium text-brand md:flex">
          <a href="#products" className="hover:text-leaf-mid hover:underline underline-offset-4">
            প্রোডাক্ট
          </a>
          <a href="#why" className="hover:text-leaf-mid hover:underline underline-offset-4">
            কেন আমরা
          </a>
          <a href="#delivery" className="hover:text-leaf-mid hover:underline underline-offset-4">
            ডেলিভারি
          </a>
          <a href="#gift" className="hover:text-leaf-mid hover:underline underline-offset-4">
            গিফট ও হোলসেল
          </a>
          <a href="#faq" className="hover:text-leaf-mid hover:underline underline-offset-4">
            প্রশ্নোত্তর
          </a>
        </nav>
        <a
          href="#order"
          className="btn btn-primary min-h-10 gap-1.5 whitespace-nowrap px-4 py-2 text-sm md:text-base"
        >
          <Icon name="cart" className="size-4" />
          অর্ডার করুন
          <CartCount />
        </a>
      </div>
    </header>
  );
}

/* ---------------- ২. হিরো ---------------- */
export function Hero() {
  const d2 = QTY_DISCOUNTS[1];
  const d5 = QTY_DISCOUNTS[0];
  const points = [
    {
      icon: 'tag',
      text: `${toBn(d2.minGrams / 1000)} কেজিতে ${toBn(d2.percent)}% ও ${toBn(d5.minGrams / 1000)} কেজিতে ${toBn(d5.percent)}% ছাড়`,
    },
    {
      icon: 'truck',
      text: `${taka(FREE_DELIVERY_MIN)}+ অর্ডারে সারাদেশে ফ্রি ডেলিভারি`,
    },
    { icon: 'clock', text: 'ঢাকায় ১–২ দিন, সারাদেশে ২–৪ দিনে ডেলিভারি' },
  ];
  return (
    <section className="hero-bg relative overflow-hidden text-white">
      <div className="container-x relative grid items-center gap-10 px-4 pb-16 pt-8 md:grid-cols-[1.05fr_1fr] md:gap-14 md:pb-28 md:pt-16">
        <div className="order-2 md:order-1">
          <Countdown />
          <h1 className="font-display mt-4 text-[2rem] font-bold leading-[1.3] md:text-[3.1rem] md:leading-[1.2]">
            ১০০% খাঁটি আমদানিকৃত খেজুর —{' '}
            <span className="text-gold-light">সরাসরি আপনার দরজায়</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/80">
            আজওয়া, মাবরুম, সুক্করি, মেডজুল সহ ১০+ জাতের প্রিমিয়াম খেজুর। হাতে পেয়ে দেখুন, চেখে দেখুন — তারপর টাকা দিন।
          </p>
          <ul className="mt-6 space-y-2 text-[15px] text-white/85">
            {points.map((pt) => (
              <li key={pt.icon} className="flex items-start gap-2">
                <span className="mt-1 text-gold-light">✓</span>
                {pt.text}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#order" className="btn btn-gold px-8 py-4 text-lg shadow-md">
              এখনই অর্ডার করুন <Icon name="arrow" className="size-5" />
            </a>
            <a href="#products" className="btn btn-ghost-light">
              সব খেজুর দেখুন
            </a>
          </div>
        </div>

        <div className="relative order-1 mx-2 md:order-2 md:mx-0">
          <div className="relative aspect-16/10 overflow-hidden rounded-[1.5rem] shadow-2xl ring-1 ring-gold-light/30 md:aspect-5/4">
            <Image
              src="/images/hero-varieties.jpg"
              alt="বাটিতে সাজানো আজওয়া, সুক্করি, মেডজুল সহ বিভিন্ন জাতের খেজুর"
              fill
              preload
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- ৩. ট্রাস্ট ব্যাজ ---------------- */
const BADGES = [
  { icon: 'wallet', text: 'ক্যাশ অন ডেলিভারি' },
  { icon: 'eye', text: 'ডেলিভারির সময় চেক করে নিন' },
  { icon: 'refresh', text: '৭ দিনের রিপ্লেসমেন্ট' },
  { icon: 'shield', text: '১০০% অরিজিনাল' },
  { icon: 'halal', text: 'হালাল' },
];

export function TrustBadges() {
  return (
    <section
      aria-label="আমাদের প্রতিশ্রুতি"
      className="bg-white px-4 py-6 md:py-8"
    >
      <ul className="container-x grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {BADGES.map((b, i) => (
          <li
            key={b.text}
            className={`flex items-center gap-2.5 rounded-xl bg-cream px-3 py-3 text-[15px] font-semibold text-brand-dark ${i === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
          >
            <span className="text-leaf-mid">
              <Icon name={b.icon} className="size-5" />
            </span>
            {b.text}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- ৫. কেন আমাদের খেজুর ---------------- */
export function WhyUs() {
  return (
    <section id="why" className="section bg-white">
      <div className="container-x grid items-center gap-10 md:grid-cols-2">
        <div className="relative aspect-3/2 overflow-hidden rounded-2xl md:aspect-4/3">
          <Image
            src="/images/date-tree.jpg"
            alt="গাছ থেকে সদ্য তোলা টাটকা খেজুর"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <span className="eyebrow">আমাদের বিশেষত্ব</span>
          <h2 className="heading mt-3">বাগান থেকে আপনার ঘরে</h2>
          <ul className="mt-6 space-y-4">
            {WHY_US.map((w) => (
              <li key={w.title} className="flex gap-3">
                <span className="mt-0.5 text-leaf-mid shrink-0">
                  <Icon name={w.icon} className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold text-brand-dark">{w.title}</h3>
                  <p className="text-[15px] text-stone-600">{w.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------- ৬. পুষ্টিগুণ ---------------- */
export function Benefits() {
  return (
    <section className="section bg-leaf text-white">
      <div className="container-x">
        <div className="text-center">
          <span className="eyebrow text-gold-light/90 bg-white/10">
            পুষ্টিগুণ ও উপকারিতা
          </span>
          <h2 className="font-display mt-3 text-[1.75rem] font-bold md:text-[2.5rem]">
            প্রতিদিনের খাবারে খেজুর কেন?
          </h2>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <li key={b.title} className="border-t border-white/15 pt-4">
              <h3 className="flex items-center gap-1.5 font-bold text-gold-light"><span>✦</span>{b.title}</h3>
              <p className="mt-1.5 text-sm text-white/80">{b.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-white/60">
          * এটি সাধারণ পুষ্টি তথ্য, কোনো রোগ নিরাময়ের দাবি নয়। ডায়াবেটিস বা
          অন্য অসুস্থতায় চিকিৎসকের পরামর্শ নিন।
        </p>
      </div>
    </section>
  );
}

/* ---------------- ৭. আসল ছবি ও রিভিউ ---------------- */
export function Reviews() {
  return (
    <section id="reviews" className="section bg-sand/30">
      <div className="container-x">
        <div className="mb-8">
          <span className="eyebrow">আমাদের স্টকের ছবি</span>
          <h2 className="heading mt-3">আমাদের খেজুর</h2>
          <p className="mt-2 text-stone-600">
            সব ছবি আমাদের নিজেদের স্টকের — যা দেখছেন, তাই পাবেন।
          </p>
        </div>

        <ul className="columns-2 gap-3 md:columns-3">
          {GALLERY.map((g) => (
            <li
              key={g.src}
              className="mb-3 break-inside-avoid overflow-hidden rounded-xl"
            >
              <Image
                src={g.src}
                alt={g.alt}
                width={g.w}
                height={g.h}
                sizes="(min-width: 768px) 33vw, 50vw"
                className="h-auto w-full"
              />
            </li>
          ))}
        </ul>

        <div className="mt-14 border-t border-sand pt-10">
          <h3 className="text-xl font-bold text-brand-dark md:text-2xl">
            ক্রেতাদের মতামত
          </h3>
          {REVIEWS.length > 0 ? (
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {REVIEWS.map((r) => (
                <li
                  key={r.name + r.text}
                  className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-sand"
                >
                  {r.image && (
                    <Image
                      src={r.image}
                      alt={`${r.name}-এর পাঠানো ছবি`}
                      width={600}
                      height={600}
                      className="mb-3 rounded-lg"
                    />
                  )}
                  <div
                    className="flex text-gold"
                    aria-label={`${toBn(r.rating)} স্টার`}
                  >
                    {Array.from({ length: 5 }, (_, i) => (
                      <Icon
                        key={i}
                        name="star"
                        filled
                        className={`size-4 ${i < r.rating ? '' : 'opacity-25'}`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-stone-700">“{r.text}”</p>
                  <p className="mt-3 text-sm font-semibold text-brand">
                    — {r.name}, {r.district}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 max-w-lg rounded-xl bg-white p-5 ring-1 ring-sand">
              <p className="text-stone-700">
                খেজুর খেয়ে কেমন লাগল? আপনার মতামত ও ছবি পাঠান — আসল ক্রেতাদের
                রিভিউ এখানে দেখানো হবে।
              </p>
              <a
                href={whatsappLink(
                  'আসসালামু আলাইকুম, আমি খেজুর নিয়ে আমার মতামত জানাতে চাই।'
                )}
                target="_blank"
                rel="noopener"
                className="btn mt-4 bg-[#25D366] text-white"
              >
                <WhatsAppIcon className="size-5" /> হোয়াটসঅ্যাপে রিভিউ পাঠান
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- ৮. ডেলিভারি ও পেমেন্ট ---------------- */
export function DeliveryInfo() {
  const zones = Object.values(DELIVERY);
  return (
    <section id="delivery" className="section bg-white">
      <div className="container-x">
        <div className="text-center">
          <span className="eyebrow">ডেলিভারি ও পেমেন্ট</span>
          <h2 className="heading mt-3">সারা বাংলাদেশে ৬৪ জেলায় ডেলিভারি</h2>
          <p className="mt-2 text-stone-600">
            ক্যাশ অন ডেলিভারি — পণ্য হাতে না পেয়ে টাকা নয়
          </p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="self-start overflow-hidden rounded-2xl ring-1 ring-sand">
            <table className="w-full text-left text-[15px]">
              <thead className="bg-leaf text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold">এলাকা</th>
                  <th className="px-4 py-3 font-semibold">চার্জ</th>
                  <th className="px-4 py-3 font-semibold">সময়</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => (
                  <tr
                    key={z.label}
                    className="border-t border-sand bg-cream/50"
                  >
                    <td className="px-4 py-3">{z.label}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-brand-dark">
                      {taka(z.charge)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{z.time}</td>
                  </tr>
                ))}
                <tr className="border-t border-sand bg-leaf-mid/10">
                  <td colSpan={3} className="px-4 py-3 font-semibold text-leaf">
                    {taka(FREE_DELIVERY_MIN)} বা তার বেশি অর্ডারে ডেলিভারি
                    সম্পূর্ণ ফ্রি!
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="space-y-3">
            {[
              {
                t: 'ক্যাশ অন ডেলিভারি',
                d: 'পণ্য হাতে পেয়ে, দেখে তারপর টাকা দিন। কোনো অগ্রিম লাগবে না।',
              },
              {
                t: 'বিকাশ / নগদ / রকেট',
                d: 'চাইলে আগেই মোবাইল ব্যাংকিংয়ে পেমেন্ট করে ট্রানজ্যাকশন আইডি দিন।',
              },
              {
                t: 'বড় অর্ডারে অগ্রিম',
                d: '৳৮,০০০+ অর্ডারে মাত্র ৳২০০ অগ্রিম, বাকি টাকা ডেলিভারির সময় — ফেক অর্ডার ঠেকাতে।',
              },
              {
                t: 'কুরিয়ার পার্টনার',
                d: 'Steadfast, Pathao, RedX — ট্র্যাকিং নম্বর SMS-এ পাঠানো হবে।',
              },
            ].map((x) => (
              <div
                key={x.t}
                className="border-b border-sand py-3 last:border-0"
              >
                <h3 className="font-bold text-brand-dark">{x.t}</h3>
                <p className="mt-0.5 text-[15px] text-stone-600">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- ৯. গিফট ও হোলসেল ---------------- */
export function GiftWholesale() {
  return (
    <section id="gift" className="section bg-sand/60">
      <div className="container-x grid gap-10 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">
            গিফট ও হোলসেল
          </p>
          <h2 className="heading mt-2">উপহার, কর্পোরেট ও পাইকারি অর্ডার</h2>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="relative aspect-square overflow-hidden rounded-xl">
              <Image
                src="/images/medjool-box.jpg"
                alt="বক্সে সাজানো মেডজুল খেজুর"
                fill
                sizes="(min-width:768px) 25vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-xl">
              <Image
                src="/images/bulk-carton.jpg"
                alt="হোলসেলের জন্য খেজুরের কার্টন"
                fill
                sizes="(min-width:768px) 25vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
          <ul className="mt-6 space-y-3">
            {[
              {
                i: 'gift',
                t: 'গিফট বক্স',
                d: 'সুন্দর র‍্যাপিংসহ — ওমরাহ/হজ্জ ফেরত উপহার, ঈদ, বিয়ে।',
              },
              {
                i: 'building',
                t: 'কর্পোরেট অর্ডার',
                d: 'অফিসের ইফতার, কর্মী ও ক্লায়েন্ট গিফট — লোগোসহ কাস্টম বক্স।',
              },
              {
                i: 'box',
                t: 'বাল্ক কার্টন (১০ কেজি+)',
                d: 'দোকান, মসজিদ, মাদ্রাসা ও ইভেন্টের জন্য পাইকারি দাম।',
              },
            ].map((x) => (
              <li key={x.t} className="flex gap-3">
                <span className="mt-0.5 shrink-0 text-leaf-mid">
                  <Icon name={x.i} className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold text-brand-dark">{x.t}</h3>
                  <p className="text-[15px] text-stone-600">{x.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <QuoteForm />
      </div>
    </section>
  );
}

/* ---------------- ১১. FAQ ---------------- */
export function Faq() {
  return (
    <section id="faq" className="section">
      <div className="container-x max-w-3xl">
        <div className="mb-8 text-center">
          <h2 className="heading">সাধারণ প্রশ্নোত্তর</h2>
          <p className="mt-2 text-stone-500 text-[15px]">আপনার মনে যে প্রশ্ন আসছে, সম্ভবত এখানেই উত্তর আছে।</p>
        </div>
        <div className="mt-8 space-y-3">
          {FAQS.map((f) => (
            <details
              key={f.q}
              className="group rounded-xl bg-white ring-1 ring-sand"
            >
              <summary className="flex items-center justify-between gap-3 px-5 py-4 text-[17px] font-semibold text-brand-dark">
                {f.q}
                <Icon
                  name="plus"
                  className="faq-icon size-5 shrink-0 text-leaf-mid transition-transform"
                />
              </summary>
              <p className="px-5 pb-5 text-stone-700">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- ১২. ফুটার ---------------- */
export function Footer() {
  return (
    <footer className="bg-brand-dark text-white/80">
      <div className="container-x grid gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="text-xl font-bold text-white">{SITE.brand}</p>
          <p className="mt-2 text-[15px]">
            {SITE.tagline} — সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।
          </p>
          <p className="mt-4 text-sm">ঠিকানা: {SITE.address}</p>
          <p className="text-sm">ট্রেড লাইসেন্স: {SITE.tradeLicense}</p>
          {SITE.bsti && <p className="text-sm">BSTI: {SITE.bsti}</p>}
        </div>
        <div>
          <p className="font-bold text-white">যোগাযোগ</p>
          <ul className="mt-3 space-y-2 text-[15px]">
            <li>
              <a href={telLink} className="hover:text-gold-light">
                হটলাইন: {SITE.hotlineDisplay}
              </a>
            </li>
            <li>
              <a
                href={whatsappLink('আসসালামু আলাইকুম')}
                target="_blank"
                rel="noopener"
                className="hover:text-gold-light"
              >
                হোয়াটসঅ্যাপ
              </a>
            </li>
            <li>
              <a
                href={`mailto:${SITE.email}`}
                className="hover:text-gold-light"
              >
                {SITE.email}
              </a>
            </li>
          </ul>
          <div className="mt-4 flex gap-3 text-sm">
            <a
              href={SITE.social.facebook}
              target="_blank"
              rel="noopener"
              className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20"
            >
              Facebook
            </a>
            <a
              href={SITE.social.instagram}
              target="_blank"
              rel="noopener"
              className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20"
            >
              Instagram
            </a>
            <a
              href={SITE.social.youtube}
              target="_blank"
              rel="noopener"
              className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20"
            >
              YouTube
            </a>
          </div>
        </div>
        <div>
          <p className="font-bold text-white">পলিসি</p>
          <ul className="mt-3 space-y-2 text-[15px]">
            <li>
              <Link href="/return-policy" className="hover:text-gold-light">
                রিটার্ন ও রিফান্ড পলিসি
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-gold-light">
                প্রাইভেসি পলিসি
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-gold-light">
                শর্তাবলি
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 px-4 py-4 text-center text-sm text-white/50">
        © {new Date().getFullYear()} {SITE.brand} · সর্বস্বত্ব সংরক্ষিত
        <span className="mx-2">·</span>
        Developed by{' '}
        <a
          href="https://hakimcolorportfolio.vercel.app/"
          target="_blank"
          rel="noopener"
          className="text-white/70 hover:text-white"
        >
          Hakim Color
        </a>
        <span className="mx-2">·</span>
        <a
          href="https://www.linkedin.com/in/hakimcolor/"
          target="_blank"
          rel="noopener"
          className="text-white/70 hover:text-white"
        >
          LinkedIn
        </a>
        <span className="mx-2">·</span>
        <a href="tel:+8801818777856" className="text-white/70 hover:text-white">
          +880 1818-777856
        </a>
        <span className="mx-2">·</span>
        <a
          href="mailto:hakimcolor777@gmail.com"
          className="text-white/70 hover:text-white"
        >
          hakimcolor777@gmail.com
        </a>
      </p>
    </footer>
  );
}

/* ---------------- ১৩. স্টিকি বটম বার (মোবাইল) ---------------- */
export function StickyBar() {
  return (
    <>
      <div className="h-[76px] md:hidden" aria-hidden="true" />
      <div className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-[1fr_auto_auto_auto] gap-2 border-t border-sand bg-white/95 p-2.5 backdrop-blur md:hidden">
        <a
          href="#order"
          className="btn btn-primary min-h-12 gap-1.5 whitespace-nowrap px-3 text-base"
        >
          <Icon name="cart" className="size-5" />
          অর্ডার করুন
          <CartCount />
        </a>
        <a
          href={telLink}
          aria-label="কল করুন"
          className="btn size-12 bg-brand p-0 text-white"
        >
          <Icon name="phone" className="size-5" />
        </a>
        <a
          href={whatsappLink('আসসালামু আলাইকুম, আমি খেজুর অর্ডার করতে চাই।')}
          target="_blank"
          rel="noopener"
          aria-label="হোয়াটসঅ্যাপ"
          className="btn size-12 bg-[#25D366] p-0 text-white"
        >
          <WhatsAppIcon className="size-5" />
        </a>
        <a
          href={SITE.messenger}
          target="_blank"
          rel="noopener"
          aria-label="মেসেঞ্জার"
          className="btn size-12 bg-[#0084FF] p-0 text-white"
        >
          <MessengerIcon className="size-5" />
        </a>
      </div>
      {/* ডেস্কটপে ভাসমান হোয়াটসঅ্যাপ বাটন */}
      <a
        href={whatsappLink('আসসালামু আলাইকুম, আমি খেজুর অর্ডার করতে চাই।')}
        target="_blank"
        rel="noopener"
        aria-label="হোয়াটসঅ্যাপে মেসেজ দিন"
        className="no-print fixed bottom-6 right-6 z-40 hidden size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg hover:scale-105 md:grid"
      >
        <WhatsAppIcon className="size-7" />
      </a>
    </>
  );
}
