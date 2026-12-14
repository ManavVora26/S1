import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { fail, ok } from "@/lib/http/response";
import { startOrderDelivery } from "@/services/delivery.service";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["DELIVERY_PARTNER"]);
    const { id } = await context.params;
    const order = await startOrderDelivery(id, user.id);
    return ok({ order: { ...order, deliveryCode: undefined } });
  } catch (err) {
    return fail(err);
  }
}
