import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { addCartItemSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import { addItemToCart } from "@/services/cart.service";

export async function POST(request: NextRequest) {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const body = await request.json().catch(() => null);
    const parsed = addCartItemSchema.safeParse(body);

    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid cart item request.",
        400
      );
    }

    const cart = await addItemToCart(
      user.id,
      parsed.data.productId,
      parsed.data.quantity,
      parsed.data.replaceCart
    );

    return ok({ cart }, 201);
  } catch (err) {
    return fail(err);
  }
}
