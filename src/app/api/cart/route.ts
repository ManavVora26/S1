import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";
import { getCustomerCartSummary } from "@/services/cart.service";

export async function GET() {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const cart = await getCustomerCartSummary(user.id);
    return ok({ cart });
  } catch (err) {
    return fail(err);
  }
}

export async function DELETE() {
  try {
    const user = await requireApiUser(["CUSTOMER"]);
    const existing = await prisma.cart.findUnique({ where: { customerId: user.id } });
    if (existing) {
      await prisma.cartItem.deleteMany({ where: { cartId: existing.id } });
      await prisma.cart.update({ where: { id: existing.id }, data: { shopId: null } });
    }
    const cart = await getCustomerCartSummary(user.id);
    return ok({ cart });
  } catch (err) {
    return fail(err);
  }
}
