import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AppError, fail, ok } from "@/lib/http/response";

export async function GET() {
  try {
    const user = await requireApiUser(["DELIVERY_PARTNER"]);
    const partner = await prisma.deliveryPartner.findUnique({ where: { userId: user.id } });
    if (!partner) {
      throw new AppError("PARTNER_NOT_FOUND", "Delivery partner profile not found.", 404);
    }

    const deliveries = await prisma.delivery.findMany({
      where: { deliveryPartnerId: partner.id },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            totalPaise: true,
            orderStatus: true,
            paymentMethod: true,
            addressSnapshot: true,
            createdAt: true,
            shop: { select: { name: true, city: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return ok({ deliveries });
  } catch (err) {
    return fail(err);
  }
}
