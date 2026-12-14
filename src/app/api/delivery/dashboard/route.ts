import { requireApiUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AppError, fail, ok } from "@/lib/http/response";

export async function GET() {
  try {
    const user = await requireApiUser(["DELIVERY_PARTNER"]);
    const partner = await prisma.deliveryPartner.findUnique({
      where: { userId: user.id },
      include: {
        user: { select: { name: true, phone: true, email: true } },
      },
    });

    if (!partner) {
      throw new AppError("PARTNER_NOT_FOUND", "Delivery partner profile not found.", 404);
    }

    const [availableOrders, activeDelivery, completedDeliveries] = await Promise.all([
      prisma.order.findMany({
        where: {
          orderStatus: "READY_FOR_PICKUP",
          deliveryPartnerId: null,
        },
        include: {
          shop: {
            select: {
              id: true,
              name: true,
              address: true,
              city: true,
              pincode: true,
              phone: true,
            },
          },
          items: { select: { id: true, productNameSnapshot: true, quantity: true } },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.order.findFirst({
        where: {
          deliveryPartnerId: partner.id,
          orderStatus: { in: ["DELIVERY_ASSIGNED", "PICKED_UP", "OUT_FOR_DELIVERY"] },
        },
        include: {
          customer: { select: { name: true, phone: true } },
          shop: {
            select: {
              id: true,
              name: true,
              address: true,
              city: true,
              pincode: true,
              phone: true,
            },
          },
          items: true,
          delivery: true,
        },
      }),
      prisma.delivery.findMany({
        where: { deliveryPartnerId: partner.id, status: "DELIVERED" },
        include: {
          order: {
            select: {
              id: true,
              orderNumber: true,
              totalPaise: true,
              paymentMethod: true,
              shop: { select: { name: true } },
            },
          },
        },
        orderBy: { deliveredAt: "desc" },
        take: 20,
      }),
    ]);

    const demoEarningsPaise = completedDeliveries.reduce(
      (sum, d) => sum + d.deliveryFeePaise,
      0
    );

    return ok({
      partner,
      availableOrders: availableOrders.map((o) => ({ ...o, deliveryCode: undefined })),
      activeDelivery: activeDelivery ? { ...activeDelivery, deliveryCode: undefined } : null,
      stats: {
        availableCount: availableOrders.length,
        completedCount: completedDeliveries.length,
        demoEarningsPaise,
      },
      recentCompleted: completedDeliveries,
    });
  } catch (err) {
    return fail(err);
  }
}
