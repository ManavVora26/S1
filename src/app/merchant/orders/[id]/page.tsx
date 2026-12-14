import React from "react";
import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { MerchantOrderDetailClient } from "@/components/merchant/MerchantOrderDetailClient";

export const dynamic = "force-dynamic";

export default async function MerchantOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser(["MERCHANT"]);
  const { shop } = await getMerchantAndPrimaryShop(user.id);
  const { id } = await params;

  const [order, unreadNotifications] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: {
        customer: { select: { name: true, phone: true } },
        items: true,
        statusHistory: {
          orderBy: { createdAt: "asc" },
          include: { changedBy: { select: { name: true, role: true } } },
        },
        deliveryPartner: {
          select: {
            vehicleType: true,
            vehicleNumber: true,
            user: { select: { name: true, phone: true } },
          },
        },
      },
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  if (!order || order.shopId !== shop.id) {
    notFound();
  }

  const serialized = {
    ...order,
    deliveryCode: undefined,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    addressSnapshot: (order.addressSnapshot ?? {}) as Record<string, string>,
    statusHistory: order.statusHistory.map((h) => ({
      ...h,
      createdAt: h.createdAt.toISOString(),
    })),
  };

  return (
    <MerchantPortalShell
      userName={user.name}
      shopName={shop.name}
      shopSlug={shop.slug}
      isOpen={shop.isOpen}
      unreadNotifications={unreadNotifications}
    >
      <MerchantOrderDetailClient initialOrder={serialized} />
    </MerchantPortalShell>
  );
}
