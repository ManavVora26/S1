import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, Store } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { ProductDetailActions } from "@/components/customer/ProductDetailActions";
import { formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function CustomerProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);
  const user = await getSessionUser();
  const isCustomer = user?.role === "CUSTOMER";
  const cartSummary = isCustomer ? await getCustomerCartSummary(user.id) : null;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      shop: true,
    },
  });

  if (!product || !product.isActive || !product.shop.isActive) {
    notFound();
  }

  return (
    <CustomerShell
      user={user}
      cartCount={cartSummary?.itemCount ?? 0}
      locale={locale}
    >
      <div className="space-y-6">
        <Link
          href={`/customer/shop/${product.shop.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475467] hover:text-[#101828]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {product.shop.name}
        </Link>

        <div className="grid gap-8 rounded-2xl border border-[#EAECF0] bg-white p-6 lg:grid-cols-12">
          <div className="flex items-center justify-center rounded-xl bg-[#F8FAFC] p-6 lg:col-span-5">
            <img
              src={product.image}
              alt={product.name}
              className="max-h-80 w-full object-contain"
            />
          </div>

          <div className="flex flex-col lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#667085]">
              <span>{product.category.nameEn}</span>
              <span>•</span>
              <span>SKU: {product.sku}</span>
              <span>•</span>
              <span>Pack: {product.unit}</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-[#101828] sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#475467]">
              {product.description}
            </p>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#101828]">
                {formatINR(product.pricePaise)}
              </span>
              {product.originalPricePaise &&
                product.originalPricePaise > product.pricePaise && (
                  <span className="text-base text-[#667085] line-through">
                    {formatINR(product.originalPricePaise)}
                  </span>
                )}
            </div>

            <div className="mt-4">
              {product.isAvailable && product.stock > 0 ? (
                <span className="inline-flex items-center rounded-full border border-[#ABEFC6] bg-[#ECFDF3] px-3 py-1 text-xs font-semibold text-[#067647]">
                  In stock ({product.stock} available)
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-[#FECDCA] bg-[#FEF3F2] px-3 py-1 text-xs font-semibold text-[#B42318]">
                  Currently out of stock
                </span>
              )}
            </div>

            <div className="mt-6 border-t border-[#EAECF0] pt-6">
              <ProductDetailActions
                productId={product.id}
                productName={product.name}
                maxStock={product.stock}
                isAvailable={product.isAvailable && product.stock > 0}
                isAuthenticatedCustomer={isCustomer}
              />
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-[#EAECF0] bg-[#F8FAFC] p-4">
              <div className="flex items-center gap-3">
                <Store className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#101828]">
                    Sold by {product.shop.name}
                  </p>
                  <p className="text-xs text-[#667085]">
                    {product.shop.address}, {product.shop.city}
                  </p>
                </div>
              </div>
              <Link
                href={`/shop/${product.shop.slug}`}
                className="text-xs font-semibold text-[#0284C7] hover:underline"
              >
                Visit Storefront
              </Link>
            </div>
          </div>
        </div>
      </div>
    </CustomerShell>
  );
}
