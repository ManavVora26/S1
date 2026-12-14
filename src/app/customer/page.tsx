import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  MapPin,
  Store,
  ArrowRight,
  Clock,
  CalendarClock,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getCustomerCartSummary } from "@/services/cart.service";
import { getTranslations, normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { ProductCard } from "@/components/shared/ProductCard";
import { EmptyState } from "@/components/ui/StateBlocks";
import { formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function CustomerHomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const categorySlug = params.category?.trim() || "";

  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);
  const t = getTranslations(locale);

  const user = await getSessionUser();
  const isCustomer = user?.role === "CUSTOMER";
  const cartSummary = isCustomer ? await getCustomerCartSummary(user.id) : null;

  const cartQtyMap: Record<string, number> = {};
  const cartItemIdMap: Record<string, string> = {};
  if (cartSummary) {
    for (const item of cartSummary.items) {
      cartQtyMap[item.productId] = item.quantity;
      cartItemIdMap[item.productId] = item.id;
    }
  }

  const [categories, shops, products] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.shop.findMany({
      where: { isActive: true, approvalStatus: "APPROVED" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        shop: { isActive: true, approvalStatus: "APPROVED" },
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        category: { select: { nameEn: true, slug: true } },
        shop: { select: { id: true, name: true, slug: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const popularProducts = products.filter((p) => p.isFeatured).slice(0, 8);
  const recommendedProducts = products.slice(0, 12);

  return (
    <CustomerShell
      user={user}
      cartCount={cartSummary?.itemCount ?? 0}
      locale={locale}
      searchQuery={q}
    >
      <div className="space-y-8">
        {/* Promotional Hero Banner */}
        <section className="overflow-hidden rounded-2xl bg-[#101828] p-6 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1D2939] px-3 py-1 text-xs font-medium text-[#38BDF8]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Demo Location: Surendranagar, Gujarat, India</span>
              </div>
              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                {t.brand.tagline}
              </h1>
              <p className="mt-2 text-sm text-[#D0D5DD]">
                Shop direct from verified independent stores in Surendranagar with immediate dispatch or scheduled delivery slots.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#D0D5DD]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  Immediate delivery
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  Scheduled time slots
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" aria-hidden="true" />
                  Direct store prices
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/shop/neighbourhood-demo-store"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#38BDF8] px-4 text-sm font-semibold text-[#101828] hover:bg-[#7DD3FC]"
              >
                Visit Shop Website
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {!isCustomer && (
                <Link
                  href="/demo"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#344054] bg-[#1D2939] px-4 text-sm font-medium text-white hover:bg-[#344054]"
                >
                  Sign in as Demo Customer
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#101828] sm:text-xl">
              {t.customer.categories}
            </h2>
            {(categorySlug || q) && (
              <Link
                href="/customer"
                className="text-xs font-semibold text-[#0284C7] hover:underline"
              >
                Clear filters
              </Link>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/customer"
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                !categorySlug
                  ? "border-[#101828] bg-[#101828] text-white"
                  : "border-[#EAECF0] bg-white text-[#344054] hover:bg-[#F8FAFC]"
              }`}
            >
              All Categories
            </Link>
            {categories.map((cat) => {
              const label =
                locale === "HI" ? cat.nameHi : locale === "GU" ? cat.nameGu : cat.nameEn;
              const active = categorySlug === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/customer?category=${cat.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#101828] bg-[#101828] text-white"
                      : "border-[#EAECF0] bg-white text-[#344054] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </section>

        {/* Nearby Shops */}
        {!q && !categorySlug && (
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#101828] sm:text-xl">
                {t.customer.nearbyShops}
              </h2>
              <Link
                href="/customer/shops"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {shops.map((shop) => (
                <div
                  key={shop.id}
                  className="flex flex-col justify-between rounded-xl border border-[#EAECF0] bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={shop.logo || "/images/shop/demo-store-logo.svg"}
                      alt={shop.name}
                      className="h-14 w-14 rounded-xl border border-[#EAECF0]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-[#101828]">
                          {shop.name}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            shop.isOpen
                              ? "bg-[#ECFDF3] text-[#067647]"
                              : "bg-[#FEF3F2] text-[#B42318]"
                          }`}
                        >
                          {shop.isOpen ? "Open" : "Closed"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#667085]">
                        {shop.address}, {shop.city} • {shop._count.products} products
                      </p>
                      <p className="mt-1 text-xs text-[#344054]">
                        Min order {formatINR(shop.minimumOrderPaise)} • Delivery{" "}
                        {formatINR(shop.deliveryFeePaise)} (within {shop.deliveryRangeKm} km)
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2 sm:mt-0 sm:flex-col">
                    <Link
                      href={`/customer/shop/${shop.slug}`}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#101828] px-4 text-xs font-semibold text-white hover:bg-[#1D2939]"
                    >
                      <Store className="h-3.5 w-3.5" aria-hidden="true" />
                      Browse Shop
                    </Link>
                    <Link
                      href={`/shop/${shop.slug}`}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-[#D0D5DD] bg-white px-4 text-xs font-medium text-[#344054] hover:bg-[#F8FAFC]"
                    >
                      Public Website
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Filtered Search Results OR Popular + Recommended */}
        {q || categorySlug ? (
          <section>
            <h2 className="text-lg font-bold text-[#101828] sm:text-xl">
              {q ? `Results for "${q}"` : "Category Products"} ({products.length})
            </h2>
            {products.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No products matched your filter"
                  description="Try a different keyword or browse the complete Neighbourhood Demo Store catalogue."
                  action={
                    <Link
                      href="/customer"
                      className="inline-flex h-9 items-center rounded-lg bg-[#101828] px-4 text-xs font-semibold text-white"
                    >
                      View All Products
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    initialCartQty={cartQtyMap[product.id] ?? 0}
                    cartItemId={cartItemIdMap[product.id]}
                    isAuthenticatedCustomer={isCustomer}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#101828] sm:text-xl">
                  {t.customer.popularProducts}
                </h2>
                <Link
                  href="/customer/shop/neighbourhood-demo-store"
                  className="text-xs font-semibold text-[#0284C7] hover:underline"
                >
                  See all items
                </Link>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {popularProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    initialCartQty={cartQtyMap[product.id] ?? 0}
                    cartItemId={cartItemIdMap[product.id]}
                    isAuthenticatedCustomer={isCustomer}
                  />
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-bold text-[#101828] sm:text-xl">
                {t.customer.recommendedProducts}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {recommendedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    initialCartQty={cartQtyMap[product.id] ?? 0}
                    cartItemId={cartItemIdMap[product.id]}
                    isAuthenticatedCustomer={isCustomer}
                  />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </CustomerShell>
  );
}
