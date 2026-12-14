import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { productPatchSchema } from "@/lib/validation/schemas";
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

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { inventory: true },
    });
    if (!existing || existing.shopId !== shop.id) {
      throw new AppError("PRODUCT_NOT_FOUND", "Product not found in your store.", 404);
    }

    const body = await request.json().catch(() => null);
    const parsed = productPatchSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message || "Invalid update.", 400);
    }

    const d = parsed.data;
    const pricePaise = d.priceRupees !== undefined ? Math.round(d.priceRupees * 100) : existing.pricePaise;
    const originalPricePaise =
      d.originalPriceRupees !== undefined
        ? d.originalPriceRupees && d.originalPriceRupees * 100 > pricePaise
          ? Math.round(d.originalPriceRupees * 100)
          : null
        : existing.originalPricePaise;

    const nextStock = d.stock !== undefined ? d.stock : existing.stock;
    const nextAvailable =
      d.isAvailable !== undefined
        ? d.isAvailable && nextStock > 0
        : nextStock > 0
          ? existing.isAvailable
          : false;

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id },
        data: {
          ...(d.name !== undefined ? { name: d.name } : {}),
          ...(d.description !== undefined ? { description: d.description } : {}),
          ...(d.categoryId !== undefined ? { categoryId: d.categoryId } : {}),
          ...(d.unit !== undefined ? { unit: d.unit } : {}),
          ...(d.image !== undefined ? { image: d.image } : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
          pricePaise,
          originalPricePaise,
          stock: nextStock,
          isAvailable: nextAvailable,
        },
        include: { category: true, inventory: true },
      });

      if (d.stock !== undefined && existing.inventory && d.stock !== existing.stock) {
        await tx.inventory.update({
          where: { id: existing.inventory.id },
          data: {
            quantityAvailable: d.stock,
            movements: {
              create: {
                change: d.stock - existing.stock,
                reason: "MERCHANT_PRODUCT_EDIT",
              },
            },
          },
        });
      }

      return prod;
    });

    return ok({ product: updated });
  } catch (err) {
    return fail(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { shop } = await getMerchantAndPrimaryShop(user.id);
    const { id } = await context.params;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing || existing.shopId !== shop.id) {
      throw new AppError("PRODUCT_NOT_FOUND", "Product not found in your store.", 404);
    }

    const orderItemCount = await prisma.orderItem.count({ where: { productId: id } });
    if (orderItemCount > 0) {
      // Preserve historical integrity while removing from active catalogue
      await prisma.product.update({
        where: { id },
        data: { isActive: false, isAvailable: false },
      });
      return ok({ archived: true, deleted: false });
    }

    await prisma.product.delete({ where: { id } });
    return ok({ deleted: true, archived: false });
  } catch (err) {
    return fail(err);
  }
}
