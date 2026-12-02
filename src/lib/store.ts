import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { Redis } from "@upstash/redis";
import type { CartLine } from "./pricing";
import type { Zone } from "./locations";

// ============================================================
//  ডেটাবেস — দুই ধরনের:
//  ১) Upstash Redis (Vercel-এ): KV_REST_API_URL ও KV_REST_API_TOKEN
//     থাকলে এটাই ব্যবহার হয়। Vercel Marketplace থেকে Upstash যুক্ত করলে
//     এগুলো নিজে থেকেই সেট হয়।
//  ২) JSON ফাইল (data/ ফোল্ডারে): Redis না থাকলে — নিজস্ব VPS বা লোকালে।
//     Vercel-এ ফাইল সেভ থাকে না, তাই সেখানে Redis লাগবেই।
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

// ---------- Redis (Upstash) ----------
const PREFIX = "khejur:";
type Collection = "orders" | "leads" | "quotes";
type Row = { id: string; createdAt: string };

let redisClient: Redis | null | undefined;
function redis(): Redis | null {
  if (redisClient !== undefined) return redisClient;
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  redisClient = url && token ? new Redis({ url, token }) : null;
  if (!redisClient && process.env.VERCEL) {
    console.error("[store] Redis সংযুক্ত নেই — Vercel-এ অর্ডার সেভ হবে না। Upstash Redis যুক্ত করুন।");
  }
  return redisClient;
}

function parse<T>(v: unknown): T {
  return (typeof v === "string" ? JSON.parse(v) : v) as T;
}

/** একটি কালেকশনের সব রো — নতুনগুলো আগে */
async function list<T extends Row>(col: Collection): Promise<T[]> {
  const r = redis();
  if (!r) return readJson<T>(`${col}.json`);
  const vals = await r.hvals(PREFIX + col);
  return (vals as unknown[]).map((v) => parse<T>(v)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function getOne<T extends Row>(col: Collection, id: string): Promise<T | undefined> {
  const r = redis();
  if (!r) return (await readJson<T>(`${col}.json`)).find((x) => x.id === id);
  const v = await r.hget(PREFIX + col, id);
  return v == null ? undefined : parse<T>(v);
}

/** নতুন রো যোগ বা পুরনোটা বদলানো */
async function save<T extends Row>(col: Collection, row: T) {
  const r = redis();
  if (r) {
    await r.hset(PREFIX + col, { [row.id]: JSON.stringify(row) });
    return;
  }
  await mutate<T>(`${col}.json`, (rows) =>
    rows.some((x) => x.id === row.id) ? rows.map((x) => (x.id === row.id ? row : x)) : [row, ...rows],
  );
}

// ---------- JSON ফাইল (Redis না থাকলে) ----------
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
export const getOrders = () => list<Order>("orders");

export async function addOrder(order: Order) {
  await save("orders", order);
}

export async function updateOrder(id: string, patch: Partial<Pick<Order, "status" | "adminNote">> & { paid?: boolean }) {
  const o = await getOne<Order>("orders", id);
  if (!o) return undefined;
  const updated: Order = {
    ...o,
    status: patch.status ?? o.status,
    adminNote: patch.adminNote ?? o.adminNote,
    payment: { ...o.payment, paid: patch.paid ?? o.payment.paid },
  };
  await save("orders", updated);
  return updated;
}

// ---------- Incomplete orders (leads) ----------
// Redis-এ "lead-open" হ্যাশে ফোন → খোলা লিডের id রাখা হয়, যাতে সব লিড খুঁজতে না হয়
const OPEN_LEADS = PREFIX + "lead-open";

export const getLeads = () => list<Lead>("leads");

export async function upsertLead(data: Omit<Lead, "id" | "createdAt" | "updatedAt" | "converted">) {
  const now = new Date().toISOString();
  const r = redis();
  if (r) {
    const openId = await r.hget<string>(OPEN_LEADS, data.phone);
    const existing = openId ? await getOne<Lead>("leads", String(openId)) : undefined;
    if (existing && !existing.converted) {
      await save("leads", { ...existing, ...data, updatedAt: now });
    } else {
      const lead: Lead = { ...data, id: newId("L"), createdAt: now, updatedAt: now, converted: false };
      await save("leads", lead);
      await r.hset(OPEN_LEADS, { [data.phone]: lead.id });
    }
    return;
  }
  await mutate<Lead>("leads.json", (rows) => {
    const existing = rows.find((l) => l.phone === data.phone && !l.converted);
    if (existing) {
      return rows.map((l) => (l === existing ? { ...l, ...data, updatedAt: now } : l));
    }
    return [{ ...data, id: newId("L"), createdAt: now, updatedAt: now, converted: false }, ...rows].slice(0, 5000);
  });
}

export async function markLeadConverted(phone: string) {
  const r = redis();
  if (r) {
    const openId = await r.hget<string>(OPEN_LEADS, phone);
    if (!openId) return;
    const lead = await getOne<Lead>("leads", String(openId));
    if (lead) await save("leads", { ...lead, converted: true });
    await r.hdel(OPEN_LEADS, phone);
    return;
  }
  await mutate<Lead>("leads.json", (rows) =>
    rows.map((l) => (l.phone === phone && !l.converted ? { ...l, converted: true } : l)),
  );
}

// ---------- Bulk / corporate quotes ----------
export const getQuotes = () => list<Quote>("quotes");

export async function addQuote(q: Quote) {
  await save("quotes", q);
}

export async function setQuoteHandled(id: string, handled: boolean) {
  const q = await getOne<Quote>("quotes", id);
  if (q) await save("quotes", { ...q, handled });
}

// ---------- helpers ----------
export function newId(prefix = "KB") {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${ymd}-${rnd}`;
}
