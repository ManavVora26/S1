import React from "react";
import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { DeliveryPortalShell } from "@/components/delivery/DeliveryPortalShell";
import { DeliveryDetailClient } from "@/components/delivery/DeliveryDetailClient";

export const dynamic = "force-dynamic";

export default async function DeliveryOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser(["DELIVERY_PARTNER"]);
  const { id } = await params;

  const partner = await prisma.deliveryPartner.findUniqueOrThrow({
    where: { userId: user.id },
  });

  const [order, unreadNotifications] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: {
        customer: { select: { name: true, phone: true } },
        shop: { select: { name: true, address: true, city: true, phone: true } },
        items: true,
      },
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  if (!order || order.deliveryPartnerId !== partner.id) {
    notFound();
  }

  const serialized = {
    ...order,
    deliveryCode: undefined,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    addressSnapshot: (order.addressSnapshot ?? {}) as Record<string, string>,
  };

  return (
    <DeliveryPortalShell
      userName={user.name}
      vehicleType={partner.vehicleType}
      isOnline={partner.isOnline}
      unreadNotifications={unreadNotifications}
    >
      <DeliveryDetailClient initialOrder={serialized} />
    </DeliveryPortalShell>
  );
}
