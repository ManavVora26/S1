import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { MerchantProductsClient } from "@/components/merchant/MerchantProductsClient";

export const dynamic = "force-dynamic";

export default async function MerchantProductsPage() {
  const user = await requirePageUser(["MERCHANT"]);
  const { shop } = await getMerchantAndPrimaryShop(user.id);

  const [products, categories, unreadNotifications] = await Promise.all([
    prisma.product.findMany({
      where: { shopId: shop.id },
      include: { category: { select: { id: true, nameEn: true } } },
      orderBy: [{ createdAt: "desc" }],
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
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
            Product Catalogue
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Shared single-source catalogue powering both marketplace and /shop/{shop.slug}.
          </p>
        </div>

        <MerchantProductsClient initialProducts={products} categories={categories} />
      </div>
    </MerchantPortalShell>
  );
}
