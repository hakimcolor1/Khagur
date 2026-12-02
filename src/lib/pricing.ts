import { findPack } from "./products";
import { getZone, type Zone } from "./locations";

// ============================================================
//  ডেলিভারি চার্জ ও ছাড়ের নিয়ম — নিজের কুরিয়ারের রেট অনুযায়ী বদলে নিন
// ============================================================

export const DELIVERY = {
  dhaka_city: { label: "ঢাকা শহর", charge: 70, time: "১–২ দিন" },
  dhaka_sub: { label: "ঢাকার আশপাশ (সাভার/গাজীপুর/নারায়ণগঞ্জ)", charge: 100, time: "১–২ দিন" },
  outside: { label: "ঢাকার বাইরে", charge: 130, time: "২–৪ দিন" },
} satisfies Record<Zone, { label: string; charge: number; time: string }>;

/** এই অঙ্কের বেশি অর্ডারে ডেলিভারি ফ্রি */
export const FREE_DELIVERY_MIN = 5000;

/** এই অঙ্কের বেশি অর্ডারে ক্যাশ অন ডেলিভারির জন্য কিছু টাকা অগ্রিম দিতে হবে (ফেক অর্ডার কমাতে) */
export const ADVANCE_REQUIRED_MIN = 8000;
/** অগ্রিমের পরিমাণ (বাকি টাকা ডেলিভারির সময়) */
export const ADVANCE_AMOUNT = 200;

/** পরিমাণ অনুযায়ী ছাড় (কম্বো/গিফট বাদে, শুধু একক খেজুরের মোট ওজনে) */
export const QTY_DISCOUNTS = [
  { minGrams: 5000, percent: 10 },
  { minGrams: 2000, percent: 5 },
];

export type CartItem = { productId: string; packId: string; qty: number };

export type CartLine = CartItem & {
  name: string;
  packLabel: string;
  unitPrice: number;
  lineTotal: number;
  grams: number;
  preorder: boolean;
};

export type Totals = {
  lines: CartLine[];
  subtotal: number;
  discountPercent: number;
  discount: number;
  zone: Zone | null;
  delivery: number;
  freeDelivery: boolean;
  total: number;
  advanceRequired: boolean;
};

export function calculate(items: CartItem[], district?: string, thana?: string): Totals {
  const lines: CartLine[] = [];
  let singleGrams = 0;
  let singleSubtotal = 0;

  for (const it of items) {
    const found = findPack(it.productId, it.packId);
    const qty = Math.max(0, Math.min(50, Math.floor(it.qty)));
    if (!found || qty === 0) continue;
    const { product, pack } = found;
    const lineTotal = pack.price * qty;
    lines.push({
      ...it,
      qty,
      name: product.name,
      packLabel: pack.label,
      unitPrice: pack.price,
      lineTotal,
      grams: pack.grams * qty,
      preorder: !product.inStock,
    });
    if (product.kind === "single") {
      singleGrams += pack.grams * qty;
      singleSubtotal += lineTotal;
    }
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const tier = QTY_DISCOUNTS.find((d) => singleGrams >= d.minGrams);
  const discountPercent = tier?.percent ?? 0;
  const discount = Math.round((singleSubtotal * discountPercent) / 100);

  const zone = district && thana ? getZone(district, thana) : null;
  const afterDiscount = subtotal - discount;
  const freeDelivery = afterDiscount >= FREE_DELIVERY_MIN;
  const delivery = zone && lines.length ? (freeDelivery ? 0 : DELIVERY[zone].charge) : 0;
  const total = afterDiscount + delivery;

  return {
    lines,
    subtotal,
    discountPercent,
    discount,
    zone,
    delivery,
    freeDelivery,
    total,
    advanceRequired: total >= ADVANCE_REQUIRED_MIN,
  };
}
