import { prisma } from "@/lib/db/prisma";
import { AppError } from "@/lib/http/response";

export async function getMerchantAndPrimaryShop(userId: string) {
  const merchant = await prisma.merchant.findUnique({
    where: { userId },
    include: {
      shops: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!merchant || !merchant.isActive) {
    throw new AppError("MERCHANT_INACTIVE", "Merchant account is inactive or not found.", 403);
  }

  const shop = merchant.shops[0];
  if (!shop) {
    throw new AppError("SHOP_NOT_FOUND", "No shop is associated with this merchant account.", 404);
  }

  return { merchant, shop };
}
