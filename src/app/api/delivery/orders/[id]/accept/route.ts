import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { fail, ok } from "@/lib/http/response";
import { acceptDeliveryOrder } from "@/services/delivery.service";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["DELIVERY_PARTNER"]);
    const { id } = await context.params;
    const result = await acceptDeliveryOrder(id, user.id);
    return ok({
      order: { ...result.order, deliveryCode: undefined },
      delivery: result.delivery,
    });
  } catch (err) {
    return fail(err);
  }
}
