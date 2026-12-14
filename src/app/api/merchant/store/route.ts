import { NextRequest } from "next/server";
import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { shopUpdateSchema } from "@/lib/validation/schemas";
import { AppError, fail, ok } from "@/lib/http/response";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";

export async function GET() {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { shop } = await getMerchantAndPrimaryShop(user.id);
    return ok({ shop });
  } catch (err) {
    return fail(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireApiUser(["MERCHANT"]);
    const { shop } = await getMerchantAndPrimaryShop(user.id);

    const body = await request.json().catch(() => null);
    const parsed = shopUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid storefront settings.",
        400
      );
    }

    const d = parsed.data;
    const updated = await prisma.shop.update({
      where: { id: shop.id },
      data: {
        name: d.name,
        description: d.description,
        phone: d.phone,
        address: d.address,
        city: d.city,
        pincode: d.pincode,
        isOpen: d.isOpen,
        deliveryAvailable: d.deliveryAvailable,
        scheduledDeliveryAvailable: d.scheduledDeliveryAvailable,
        minimumOrderPaise: Math.round(d.minimumOrderRupees * 100),
        deliveryFeePaise: Math.round(d.deliveryFeeRupees * 100),
        freeDeliveryThresholdPaise: Math.round(d.freeDeliveryThresholdRupees * 100),
        deliveryRangeKm: d.deliveryRangeKm,
        preparationMinutes: d.preparationMinutes,
        ...(d.logo ? { logo: d.logo } : {}),
        ...(d.coverImage ? { coverImage: d.coverImage } : {}),
      },
    });

    return ok({ shop: updated });
  } catch (err) {
    return fail(err);
  }
}
