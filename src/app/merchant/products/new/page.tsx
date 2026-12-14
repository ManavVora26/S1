import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { NewProductClient } from "@/components/merchant/NewProductClient";

export const dynamic = "force-dynamic";

export default async function MerchantNewProductPage() {
  const user = await requirePageUser(["MERCHANT"]);
  const { shop } = await getMerchantAndPrimaryShop(user.id);

  const [categories, unreadNotifications] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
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
            Add New Product
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Add an item directly to {shop.name} and the shared marketplace.
          </p>
        </div>

        <NewProductClient categories={categories} />
      </div>
    </MerchantPortalShell>
  );
}
