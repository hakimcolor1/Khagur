import { ORDER_STATUSES, updateOrder, type OrderStatus } from "@/lib/store";
import { isAdmin, sendSms, str } from "@/lib/server-utils";
import { SITE } from "@/lib/site";

const STATUS_SMS: Partial<Record<OrderStatus, string>> = {
  confirmed: "আপনার অর্ডার কনফার্ম হয়েছে।",
  shipped: "আপনার অর্ডার কুরিয়ারে পাঠানো হয়েছে।",
};

export async function PATCH(req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  if (!isAdmin(req)) return Response.json({ ok: false, message: "অনুমতি নেই" }, { status: 401 });
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  const status = str(body.status, 20) as OrderStatus;
  const patch: Parameters<typeof updateOrder>[1] = {};
  if (status) {
    if (!ORDER_STATUSES.includes(status)) {
      return Response.json({ ok: false, message: "ভুল স্ট্যাটাস" }, { status: 400 });
    }
    patch.status = status;
  }
  if (typeof body.adminNote === "string") patch.adminNote = str(body.adminNote, 500);
  if (typeof body.paid === "boolean") patch.paid = body.paid;

  const order = await updateOrder(id, patch);
  if (!order) return Response.json({ ok: false, message: "অর্ডার পাওয়া যায়নি" }, { status: 404 });

  const msg = patch.status ? STATUS_SMS[patch.status] : undefined;
  if (msg) void sendSms(order.phone, `${SITE.brandEn}: ${msg} অর্ডার ${order.id}`);

  return Response.json({ ok: true, order });
}
