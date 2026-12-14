import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { MerchantStoreClient } from "@/components/merchant/MerchantStoreClient";

export const dynamic = "force-dynamic";

export default async function MerchantStorePage() {
  const user = await requirePageUser(["MERCHANT"]);
  const { shop } = await getMerchantAndPrimaryShop(user.id);
  const unreadNotifications = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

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
            Storefront Profile &amp; Delivery Settings
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Changes immediately reflect across the marketplace and your public shop website.
          </p>
        </div>

        <MerchantStoreClient initialShop={shop} />
      </div>
    </MerchantPortalShell>
  );
}
