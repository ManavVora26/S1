import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { updateCartItemSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import { removeCartItem, updateCartItemQuantity } from "@/services/cart.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = updateCartItemSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid quantity.",
        400
      );
    }

    const cart = await updateCartItemQuantity(user.id, id, parsed.data.quantity);
    return ok({ cart });
  } catch (err) {
    return fail(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const { id } = await context.params;
    const cart = await removeCartItem(user.id, id);
    return ok({ cart });
  } catch (err) {
    return fail(err);
  }
}
