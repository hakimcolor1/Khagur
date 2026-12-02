import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { CartLine } from "./pricing";
import type { Zone } from "./locations";

// ============================================================
//  সহজ JSON-ফাইল ডেটাবেস (data/ ফোল্ডারে)।
//  নিজস্ব সার্ভার/VPS-এ চলবে। Vercel-এর মতো সার্ভারলেস হোস্টিংয়ে
//  ফাইল সেভ থাকে না — সেখানে Postgres/Supabase ইত্যাদিতে বদলাতে হবে।
//  বদলাতে চাইলে শুধু এই ফাইলের ফাংশনগুলো বদলালেই হবে।
// ============================================================

export const ORDER_STATUSES = [
  "pending", "confirmed", "shipped", "delivered", "cancelled", "returned",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PaymentMethod = "cod" | "bkash" | "nagad" | "rocket";

export type Order = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  name: string;
  phone: string;
  address: string;
  district: string;
  thana: string;
  zone: Zone;
  note: string;
  giftWrap: boolean;
  lines: CartLine[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  payment: {
    method: PaymentMethod;
    trxId: string;
    advanceTrxId: string;
    paid: boolean;
  };
  utm: Record<string, string>;
  ip: string;
  adminNote: string;
};

export type Lead = {
  id: string;
  phone: string;
  name: string;
  district: string;
  items: string;
  createdAt: string;
  updatedAt: string;
  converted: boolean;
};

export type Quote = {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  company: string;
  kind: string;
  quantity: string;
  message: string;
  handled: boolean;
};

const DATA_DIR = path.join(process.cwd(), "data");

async function readJson<T>(file: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), "utf8");
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

// একসাথে একাধিক রিকোয়েস্ট এলে ফাইল যেন নষ্ট না হয় — লেখাগুলো লাইনে রাখা হয়
let queue: Promise<unknown> = Promise.resolve();
function mutate<T>(file: string, fn: (rows: T[]) => T[] | Promise<T[]>): Promise<T[]> {
  const job = queue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const rows = await readJson<T>(file);
    const next = await fn(rows);
    const tmp = path.join(DATA_DIR, file + ".tmp");
    await fs.writeFile(tmp, JSON.stringify(next, null, 2), "utf8");
    await fs.rename(tmp, path.join(DATA_DIR, file));
    return next;
  });
  queue = job.catch(() => undefined);
  return job;
}

// ---------- Orders ----------
export const getOrders = () => readJson<Order>("orders.json");

export async function addOrder(order: Order) {
  await mutate<Order>("orders.json", (rows) => [order, ...rows]);
}

export async function updateOrder(id: string, patch: Partial<Pick<Order, "status" | "adminNote">> & { paid?: boolean }) {
  let updated: Order | undefined;
  await mutate<Order>("orders.json", (rows) =>
    rows.map((o) => {
      if (o.id !== id) return o;
      updated = {
        ...o,
        status: patch.status ?? o.status,
        adminNote: patch.adminNote ?? o.adminNote,
        payment: { ...o.payment, paid: patch.paid ?? o.payment.paid },
      };
      return updated;
    }),
  );
  return updated;
}

// ---------- Incomplete orders (leads) ----------
export const getLeads = () => readJson<Lead>("leads.json");

export async function upsertLead(data: Omit<Lead, "id" | "createdAt" | "updatedAt" | "converted">) {
  const now = new Date().toISOString();
  await mutate<Lead>("leads.json", (rows) => {
    const existing = rows.find((l) => l.phone === data.phone && !l.converted);
    if (existing) {
      return rows.map((l) => (l === existing ? { ...l, ...data, updatedAt: now } : l));
    }
    return [{ ...data, id: newId("L"), createdAt: now, updatedAt: now, converted: false }, ...rows].slice(0, 5000);
  });
}

export async function markLeadConverted(phone: string) {
  await mutate<Lead>("leads.json", (rows) =>
    rows.map((l) => (l.phone === phone && !l.converted ? { ...l, converted: true } : l)),
  );
}

// ---------- Bulk / corporate quotes ----------
export const getQuotes = () => readJson<Quote>("quotes.json");

export async function addQuote(q: Quote) {
  await mutate<Quote>("quotes.json", (rows) => [q, ...rows]);
}

export async function setQuoteHandled(id: string, handled: boolean) {
  await mutate<Quote>("quotes.json", (rows) => rows.map((q) => (q.id === id ? { ...q, handled } : q)));
}

// ---------- helpers ----------
export function newId(prefix = "KB") {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${ymd}-${rnd}`;
}
