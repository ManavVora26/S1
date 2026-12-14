import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { AppError, fail, ok } from "@/lib/http/response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        shop: {
          select: {
            id: true,
            name: true,
            slug: true,
            isOpen: true,
            isActive: true,
            approvalStatus: true,
            minimumOrderPaise: true,
            deliveryFeePaise: true,
            freeDeliveryThresholdPaise: true,
            preparationMinutes: true,
          },
        },
      },
    });

    if (!product || !product.isActive || !product.shop.isActive) {
      throw new AppError("PRODUCT_NOT_FOUND", "Product not found.", 404);
    }

    return ok({ product });
  } catch (err) {
    return fail(err);
  }
}
