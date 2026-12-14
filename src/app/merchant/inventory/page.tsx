import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { MerchantInventoryClient } from "@/components/merchant/MerchantInventoryClient";

export const dynamic = "force-dynamic";

export default async function MerchantInventoryPage() {
  const user = await requirePageUser(["MERCHANT"]);
  const { shop } = await getMerchantAndPrimaryShop(user.id);

  const [products, unreadNotifications] = await Promise.all([
    prisma.product.findMany({
      where: { shopId: shop.id, isActive: true },
      include: { inventory: { select: { lowStockThreshold: true } } },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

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
            Inventory Control
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Update available stock levels. Checkout prevents orders beyond real inventory.
          </p>
        </div>

        <MerchantInventoryClient initialProducts={products} />
      </div>
    </MerchantPortalShell>
  );
}
