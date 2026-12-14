import { NextRequest } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { fail, ok } from "@/lib/http/response";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q")?.trim();
    const city = request.nextUrl.searchParams.get("city")?.trim();

    const shops = await prisma.shop.findMany({
      where: {
        isActive: true,
        approvalStatus: "APPROVED",
        ...(city ? { city: { contains: city, mode: "insensitive" } } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { categoriesSummary: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        logo: true,
        coverImage: true,
        address: true,
        city: true,
        state: true,
        pincode: true,
        phone: true,
        openingHours: true,
        isOpen: true,
        minimumOrderPaise: true,
        deliveryFeePaise: true,
        freeDeliveryThresholdPaise: true,
        deliveryRangeKm: true,
        deliveryAvailable: true,
        scheduledDeliveryAvailable: true,
        preparationMinutes: true,
        categoriesSummary: true,
        _count: { select: { products: { where: { isActive: true } }, reviews: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return ok({ shops });
  } catch (err) {
    return fail(err);
  }
}
