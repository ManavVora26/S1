import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { merchantOrderStatusSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import { transitionOrderStatus } from "@/services/order.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = merchantOrderStatusSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid order status update.",
        400
      );
    }

    const order = await transitionOrderStatus({
      orderId: id,
      actorUserId: user.id,
      actorRole: user.role,
      targetStatus: parsed.data.status,
      reason: parsed.data.reason,
    });

    return ok({ order: { ...order, deliveryCode: undefined } });
  } catch (err) {
    return fail(err);
  }
}
