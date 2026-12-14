import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { BrandMark } from "@/components/shared/BrandMark";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { StorefrontView } from "@/components/shared/StorefrontView";

export const dynamic = "force-dynamic";

export default async function PublicShopStorefrontPage({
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/customer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAECF0] px-2.5 py-1.5 text-xs font-medium text-[#344054] hover:bg-[#F8FAFC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Marketplace
            </Link>
            <span className="hidden text-xs text-[#98A2B3] sm:inline">|</span>
            <Link href="/" className="hidden sm:inline-flex">
              <BrandMark />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <LanguageSwitcher currentLocale={locale} compact />
            </div>
            <Link
              href="/customer/cart"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#101828] px-3 text-xs font-semibold text-white hover:bg-[#1D2939]"
            >
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              Cart ({cartSummary?.itemCount ?? 0})
            </Link>
            {!user && (
              <Link
                href="/demo"
                className="inline-flex h-9 items-center rounded-lg border border-[#D0D5DD] bg-white px-3 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC]"
              >
                Demo Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#B2DDFF] bg-[#EFF8FF] px-4 py-2 text-xs text-[#175CD3]">
          <span>
            <strong>Direct Shop Website:</strong> Powered by the same live inventory and order engine as the universal marketplace.
          </span>
          <span className="font-mono text-[11px]">/shop/{shop.slug}</span>
        </div>

        <StorefrontView
          shop={shop}
          products={shop.products}
          categories={categories}
          cartQtyMap={cartQtyMap}
          cartItemIdMap={cartItemIdMap}
          cartCount={cartSummary?.itemCount ?? 0}
          isAuthenticatedCustomer={isCustomer}
          isPublicStandalone
        />
      </main>
    </div>
  );
}
