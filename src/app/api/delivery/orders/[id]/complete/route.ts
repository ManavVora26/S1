import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { deliveryCompleteSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import { completeOrderDelivery } from "@/services/delivery.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["DELIVERY_PARTNER"]);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = deliveryCompleteSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Enter the 4-digit delivery confirmation code.",
        400
      );
    }

    const order = await completeOrderDelivery(id, user.id, parsed.data.deliveryCode);
    return ok({ order: { ...order, deliveryCode: undefined } });
  } catch (err) {
    return fail(err);
  }
}
