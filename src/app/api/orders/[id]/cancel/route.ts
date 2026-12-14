import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { fail, ok } from "@/lib/http/response";
import { transitionOrderStatus } from "@/services/order.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const reason = typeof body?.reason === "string" ? body.reason : "Cancelled by customer";

    const order = await transitionOrderStatus({
      orderId: id,
      actorUserId: user.id,
      actorRole: user.role,
      targetStatus: "CANCELLED",
      reason,
    });

    return ok({ order });
  } catch (err) {
    return fail(err);
  }
}
