// ============================================================
//  প্রোডাক্ট ও দাম — প্রকৃত স্টক ও দাম অনুযায়ী বদলে নিন।
//  দাম টাকায় (৳)। oldPrice = আগের দাম (কাটা দাগে দেখাবে)।
//  inStock: false দিলে "স্টক আউট" ব্যাজ ও প্রি-অর্ডার অপশন দেখাবে।
//  (ভুয়া "স্টক শেষ" দেখাবেন না — শুধু সত্যিকারের স্টক অনুযায়ী দিন)
// ============================================================

export type Pack = {
  id: string;
  label: string; // প্রদর্শনের নাম
  grams: number; // মোট ওজন (ছাড়ের হিসাবে লাগে)
  price: number;
  oldPrice?: number;
};

export type Product = {
  id: string;
  name: string;
  nameEn: string;
  origin: string;
  image: string;
  imageAlt: string;
  imagePosition?: string; // ছবির কোন অংশ দেখাবে (object-position)
  taste: string[]; // নরম / আঠালো / মিষ্টি ... (কম্বোতে: বক্সে কী কী থাকছে)
  /** স্বাদের মাপ ১–৫ — কার্ডে মিটার হিসেবে দেখায় (শুধু একক খেজুরে) */
  sweetness?: number;
  softness?: number;
  description: string;
  inStock: boolean;
  badge?: string;
  packs: Pack[];
  kind: "single" | "combo" | "gift";
};

// প্রতি কেজির দাম থেকে প্যাকের দাম বানানোর হেল্পার
function makePacks(perKg: number, oldPerKg: number): Pack[] {
  const r = (n: number) => Math.round(n / 10) * 10;
  return [
    { id: "500g", label: "৫০০ গ্রাম", grams: 500, price: r(perKg * 0.52), oldPrice: r(oldPerKg * 0.52) },
    { id: "1kg", label: "১ কেজি", grams: 1000, price: r(perKg), oldPrice: r(oldPerKg) },
    { id: "3kg", label: "৩ কেজি", grams: 3000, price: r(perKg * 3), oldPrice: r(oldPerKg * 3) },
    { id: "5kg", label: "৫ কেজি", grams: 5000, price: r(perKg * 5), oldPrice: r(oldPerKg * 5) },
  ];
}

export const PRODUCTS: Product[] = [
  {
    id: "ajwa",
    name: "আজওয়া খেজুর",
    nameEn: "Ajwa Dates",
    origin: "সৌদি আরব (মদিনা)",
    image: "/images/combo-box.jpg",
    imageAlt: "কালো রঙের নরম আজওয়া খেজুর",
    imagePosition: "50% 97%",
    taste: ["নরম", "হালকা মিষ্টি", "কালচে"],
    sweetness: 3,
    softness: 4,
    description: "মদিনার বিখ্যাত কালো খেজুর। নরম, হালকা মিষ্টি, সুন্নাহর খেজুর হিসেবে পরিচিত।",
    inStock: true,
    badge: "বেস্ট সেলার",
    packs: makePacks(1650, 1900),
    kind: "single",
  },
  {
    id: "mabroom",
    name: "মাবরুম খেজুর",
    nameEn: "Mabroom Dates",
    origin: "সৌদি আরব",
    image: "/images/mabroom.jpg",
    imageAlt: "লম্বা লালচে-বাদামি মাবরুম খেজুর",
    taste: ["চিবানো যায়", "কম মিষ্টি", "লম্বা"],
    sweetness: 2,
    softness: 3,
    description: "লম্বা, লালচে-বাদামি, হালকা চিবানো স্বাদ। যাঁরা কম মিষ্টি পছন্দ করেন তাঁদের জন্য।",
    inStock: true,
    packs: makePacks(1250, 1450),
    kind: "single",
  },
  {
    id: "sukkari",
    name: "সুক্করি খেজুর",
    nameEn: "Sukkari Dates",
    origin: "সৌদি আরব (আল-কাসিম)",
    image: "/images/sukkari.jpg",
    imageAlt: "সোনালি রঙের নরম সুক্করি খেজুর",
    taste: ["খুব নরম", "মধুর মতো মিষ্টি", "সোনালি"],
    sweetness: 5,
    softness: 5,
    description: "সোনালি রঙ, মুখে গলে যায়, মধুর মতো মিষ্টি। ইফতারে সবার প্রিয়।",
    inStock: true,
    badge: "জনপ্রিয়",
    packs: makePacks(950, 1100),
    kind: "single",
  },
  {
    id: "medjool",
    name: "মেডজুল খেজুর",
    nameEn: "Medjool Dates",
    origin: "জর্ডান / ফিলিস্তিন",
    image: "/images/medjool.jpg",
    imageAlt: "বড় আকারের রসালো মেডজুল খেজুর",
    taste: ["বড় সাইজ", "রসালো", "ক্যারামেল স্বাদ"],
    sweetness: 4,
    softness: 5,
    description: "খেজুরের রাজা — বড়, রসালো, ক্যারামেলের মতো স্বাদ। উপহারের জন্য সেরা।",
    inStock: true,
    badge: "প্রিমিয়াম",
    packs: makePacks(1950, 2250),
    kind: "single",
  },
  {
    id: "safawi",
    name: "সফাওয়ি খেজুর",
    nameEn: "Safawi Dates",
    origin: "সৌদি আরব (মদিনা)",
    image: "/images/safawi.jpg",
    imageAlt: "গাঢ় বাদামি সফাওয়ি খেজুর",
    taste: ["নরম", "মাঝারি মিষ্টি", "গাঢ় রঙ"],
    sweetness: 3,
    softness: 4,
    description: "গাঢ় বাদামি, নরম ও মাঝারি মিষ্টি। প্রতিদিন খাওয়ার জন্য দারুণ।",
    inStock: true,
    packs: makePacks(1100, 1300),
    kind: "single",
  },
  {
    id: "mariam",
    name: "মরিয়ম খেজুর",
    nameEn: "Mariam Dates",
    origin: "ইরান / সৌদি আরব",
    image: "/images/mariam.jpg",
    imageAlt: "লালচে রঙের মরিয়ম খেজুর",
    taste: ["আঠালো", "মিষ্টি", "লালচে"],
    sweetness: 4,
    softness: 4,
    description: "লালচে রঙের আঠালো ও মিষ্টি খেজুর। দামে সাশ্রয়ী, স্বাদে অসাধারণ।",
    inStock: true,
    packs: makePacks(950, 1100),
    kind: "single",
  },
  {
    id: "kalmi",
    name: "কালমি খেজুর",
    nameEn: "Kalmi Dates",
    origin: "সৌদি আরব",
    image: "/images/kalmi.jpg",
    imageAlt: "হাতে রাখা কালমি খেজুর",
    taste: ["চিবানো যায়", "মাঝারি মিষ্টি", "লম্বা"],
    sweetness: 3,
    softness: 3,
    description: "লম্বা ও শক্ত-নরম মিশ্রণ, মাঝারি মিষ্টি। সতেজ ও টাটকা স্টক।",
    inStock: true,
    packs: makePacks(1050, 1250),
    kind: "single",
  },
  {
    id: "deglet-noor",
    name: "ডেগলেট নূর খেজুর",
    nameEn: "Deglet Noor Dates",
    origin: "তিউনিসিয়া / আলজেরিয়া",
    image: "/images/deglet-noor.jpg",
    imageAlt: "স্বচ্ছ সোনালি ডেগলেট নূর খেজুর",
    taste: ["হালকা মিষ্টি", "স্বচ্ছ সোনালি", "আধা-শুকনো"],
    sweetness: 2,
    softness: 2,
    description: "আলোয় স্বচ্ছ দেখা যায় এমন সোনালি খেজুর। হালকা মিষ্টি, বাদামের মতো ঘ্রাণ।",
    inStock: true,
    packs: makePacks(750, 900),
    kind: "single",
  },
  {
    id: "khudri",
    name: "খুদরি খেজুর",
    nameEn: "Khudri Dates",
    origin: "সৌদি আরব",
    image: "/images/khudri.jpg",
    imageAlt: "হালকা বাদামি খুদরি খেজুর",
    taste: ["চিবানো যায়", "কম মিষ্টি", "সাশ্রয়ী"],
    sweetness: 2,
    softness: 2,
    description: "হালকা বাদামি, কম মিষ্টি। পরিবারের প্রতিদিনের জন্য সবচেয়ে সাশ্রয়ী।",
    inStock: true,
    packs: makePacks(650, 780),
    kind: "single",
  },
  {
    id: "sagai",
    name: "সাগাই খেজুর",
    nameEn: "Sagai Dates",
    origin: "সৌদি আরব (রিয়াদ)",
    image: "/images/sagai.jpg",
    imageAlt: "দুই রঙের সাগাই খেজুর — অর্ধেক বাদামি, অর্ধেক সোনালি",
    taste: ["মচমচে আগা", "মিষ্টি", "দুই রঙ"],
    sweetness: 4,
    softness: 3,
    description: "অর্ধেক নরম বাদামি, অর্ধেক মচমচে সোনালি — দুই রকম স্বাদ এক খেজুরে।",
    inStock: true,
    packs: makePacks(1050, 1200),
    kind: "single",
  },
];

export const COMBOS: Product[] = [
  {
    id: "iftar-combo",
    name: "ইফতার কম্বো",
    nameEn: "Iftar Combo",
    origin: "সৌদি আরব",
    image: "/images/combo-box.jpg",
    imageAlt: "সুক্করি, মাবরুম ও আজওয়া খেজুরের কম্বো বক্স",
    taste: ["১ কেজি সুক্করি", "১ কেজি মাবরুম", "৫০০ গ্রাম আজওয়া"],
    description: "তিন রকম খেজুর এক বক্সে — পুরো পরিবারের ইফতারের জন্য।",
    inStock: true,
    badge: "কম্বো অফার",
    packs: [{ id: "box", label: "২.৫ কেজি বক্স", grams: 2500, price: 2850, oldPrice: 3150 }],
    kind: "combo",
  },
  {
    id: "premium-combo",
    name: "প্রিমিয়াম কম্বো",
    nameEn: "Premium Combo",
    origin: "সৌদি আরব",
    image: "/images/hero-varieties.jpg",
    imageAlt: "বিভিন্ন জাতের খেজুর বাটিতে সাজানো",
    taste: ["২ কেজি আজওয়া", "১ কেজি সুক্করি"],
    description: "২ কেজি আজওয়া + ১ কেজি সুক্করি — সাশ্রয়ী দামে প্রিমিয়াম স্বাদ।",
    inStock: true,
    badge: "সাশ্রয়ী",
    packs: [{ id: "box", label: "৩ কেজি বক্স", grams: 3000, price: 4150, oldPrice: 4750 }],
    kind: "combo",
  },
  {
    id: "gift-box",
    name: "গিফট বক্স",
    nameEn: "Gift Box",
    origin: "সৌদি আরব / জর্ডান",
    image: "/images/medjool-box.jpg",
    imageAlt: "বক্সে সাজানো প্রিমিয়াম মেডজুল খেজুর",
    taste: ["মেডজুল", "আজওয়া", "সুক্করি", "গিফট র‍্যাপ"],
    description: "সুন্দর গিফট র‍্যাপসহ প্রিমিয়াম খেজুরের বক্স — ওমরাহ/হজ্জ ফেরত উপহার ও কর্পোরেট গিফটের জন্য।",
    inStock: true,
    badge: "উপহার",
    packs: [
      { id: "1kg", label: "১ কেজি গিফট বক্স", grams: 1000, price: 1950, oldPrice: 2200 },
      { id: "2kg", label: "২ কেজি গিফট বক্স", grams: 2000, price: 3750, oldPrice: 4200 },
    ],
    kind: "gift",
  },
];

export const ALL_PRODUCTS: Product[] = [...PRODUCTS, ...COMBOS];

export function findProduct(id: string) {
  return ALL_PRODUCTS.find((p) => p.id === id);
}

export function findPack(productId: string, packId: string) {
  const p = findProduct(productId);
  if (!p) return undefined;
  const pack = p.packs.find((k) => k.id === packId);
  if (!pack) return undefined;
  return { product: p, pack };
}

export function minPrice(p: Product) {
  return Math.min(...p.packs.map((k) => k.price));
}
