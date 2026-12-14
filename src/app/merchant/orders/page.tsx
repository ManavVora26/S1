import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { MerchantOrdersClient } from "@/components/merchant/MerchantOrdersClient";

export const dynamic = "force-dynamic";

export default async function MerchantOrdersPage() {
  const user = await requirePageUser(["MERCHANT"]);
  const { shop } = await getMerchantAndPrimaryShop(user.id);

  const [orders, unreadNotifications] = await Promise.all([
    prisma.order.findMany({
      where: { shopId: shop.id },
      include: {
        customer: { select: { name: true, phone: true } },
        items: { select: { id: true } },
        deliveryPartner: {
          select: {
            vehicleType: true,
            user: { select: { name: true, phone: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  const serialized = orders.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  }));

  return (
    <MerchantPortalShell
      userName={user.name}
      shopName={shop.name}
      shopSlug={shop.slug}
      isOpen={shop.isOpen}
      unreadNotifications={unreadNotifications}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Order Management
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Live order inbox — auto-refreshes every 7 seconds during demonstrations.
          </p>
        </div>

        <MerchantOrdersClient initialOrders={serialized} />
      </div>
    </MerchantPortalShell>
  );
}
