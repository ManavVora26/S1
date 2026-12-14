import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { inventoryAdjustSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { shop } = await getMerchantAndPrimaryShop(user.id);
    const { id } = await context.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: { inventory: true },
    });

    if (!product || product.shopId !== shop.id) {
      throw new AppError("PRODUCT_NOT_FOUND", "Product not found in your inventory.", 404);
    }

    const body = await request.json().catch(() => null);
    const parsed = inventoryAdjustSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Invalid stock value.", 400);
    }

    const nextStock = parsed.data.stock;
    const nextAvailable =
      parsed.data.isAvailable !== undefined
        ? parsed.data.isAvailable && nextStock > 0
        : nextStock > 0;

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.product.update({
        where: { id },
        data: {
          stock: nextStock,
          isAvailable: nextAvailable,
        },
      });

      if (product.inventory) {
        await tx.inventory.update({
          where: { id: product.inventory.id },
          data: {
            quantityAvailable: nextStock,
            movements: {
              create: {
                change: nextStock - product.stock,
                reason: parsed.data.reason,
              },
            },
          },
        });
      }

      return p;
    });

    return ok({ product: updated });
  } catch (err) {
    return fail(err);
  }
}
