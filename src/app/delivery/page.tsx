import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { DeliveryPortalShell } from "@/components/delivery/DeliveryPortalShell";
import { DeliveryDashboardClient } from "@/components/delivery/DeliveryDashboardClient";

export const dynamic = "force-dynamic";

export default async function DeliveryDashboardPage() {
  const user = await requirePageUser(["DELIVERY_PARTNER"]);

  const partner = await prisma.deliveryPartner.findUniqueOrThrow({
    where: { userId: user.id },
  });

  const [availableOrders, activeOrder, completedDeliveries, unreadNotifications] =
    await Promise.all([
      prisma.order.findMany({
        where: { orderStatus: "READY_FOR_PICKUP", deliveryPartnerId: null },
        include: {
          shop: { select: { name: true, address: true, city: true } },
          items: { select: { id: true } },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.order.findFirst({
        where: {
          deliveryPartnerId: partner.id,
          orderStatus: { in: ["DELIVERY_ASSIGNED", "PICKED_UP", "OUT_FOR_DELIVERY"] },
        },
        include: {
          shop: { select: { name: true, address: true, city: true } },
          items: { select: { id: true } },
        },
      }),
      prisma.delivery.findMany({
        where: { deliveryPartnerId: partner.id, status: "DELIVERED" },
        select: { deliveryFeePaise: true },
      }),
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
    ]);

  const demoEarningsPaise = completedDeliveries.reduce(
    (s, d) => s + d.deliveryFeePaise,
    0
  );

  return (
    <DeliveryPortalShell
      userName={user.name}
      vehicleType={partner.vehicleType}
      isOnline={partner.isOnline}
      unreadNotifications={unreadNotifications}
    >
      <DeliveryDashboardClient
        initialIsOnline={partner.isOnline}
        initialAvailable={availableOrders.map((o) => ({
          ...o,
          addressSnapshot: (o.addressSnapshot ?? {}) as Record<string, string>,
        }))}
        initialActive={
          activeOrder
            ? {
                ...activeOrder,
                addressSnapshot: (activeOrder.addressSnapshot ?? {}) as Record<string, string>,
              }
            : null
        }
        completedCount={completedDeliveries.length}
        demoEarningsPaise={demoEarningsPaise}
      />
    </DeliveryPortalShell>
  );
}
