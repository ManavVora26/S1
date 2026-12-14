import React from "react";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { StorefrontView } from "@/components/shared/StorefrontView";

export const dynamic = "force-dynamic";

export default async function CustomerShopDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);
  const user = await getSessionUser();
  const isCustomer = user?.role === "CUSTOMER";
  const cartSummary = isCustomer ? await getCustomerCartSummary(user.id) : null;

  const shop = await prisma.shop.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        include: { category: { select: { nameEn: true, slug: true } } },
        orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
      },
    },
  });

  if (!shop || !shop.isActive || shop.approvalStatus !== "APPROVED") {
    notFound();
  }

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const cartQtyMap: Record<string, number> = {};
  const cartItemIdMap: Record<string, string> = {};
  if (cartSummary) {
    for (const item of cartSummary.items) {
      cartQtyMap[item.productId] = item.quantity;
      cartItemIdMap[item.productId] = item.id;
    }
  }

  return (
    <CustomerShell
      user={user}
      cartCount={cartSummary?.itemCount ?? 0}
      locale={locale}
    >
      <StorefrontView
        shop={shop}
        products={shop.products}
        categories={categories}
        cartQtyMap={cartQtyMap}
        cartItemIdMap={cartItemIdMap}
        cartCount={cartSummary?.itemCount ?? 0}
        isAuthenticatedCustomer={isCustomer}
      />
    </CustomerShell>
  );
}
