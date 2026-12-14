import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { Store, MapPin, Clock, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function CustomerShopsPage() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);
  const user = await getSessionUser();
  const cartSummary =
    user?.role === "CUSTOMER" ? await getCustomerCartSummary(user.id) : null;

  const shops = await prisma.shop.findMany({
    where: { isActive: true, approvalStatus: "APPROVED" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <CustomerShell
      user={user}
      cartCount={cartSummary?.itemCount ?? 0}
      locale={locale}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Nearby Neighbourhood Shops
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Independent local stores operating in Surendranagar, Gujarat.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {shops.map((shop) => (
            <article
              key={shop.id}
              className="overflow-hidden rounded-xl border border-[#EAECF0] bg-white"
            >
              <div className="h-36 w-full bg-[#101828]">
                <img
                  src={shop.coverImage || "/images/shop/demo-store-cover.svg"}
                  alt={shop.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#101828]">{shop.name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      shop.isOpen
                        ? "bg-[#ECFDF3] text-[#067647]"
                        : "bg-[#FEF3F2] text-[#B42318]"
                    }`}
                  >
                    {shop.isOpen ? "Open Now" : "Closed"}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#475467]">{shop.description}</p>
                <div className="mt-4 space-y-1.5 text-xs text-[#667085]">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    {shop.address}, {shop.city} {shop.pincode}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    {shop._count.products} products • Min order{" "}
                    {formatINR(shop.minimumOrderPaise)} • Delivery{" "}
                    {formatINR(shop.deliveryFeePaise)}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link
                    href={`/customer/shop/${shop.slug}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#101828] px-4 text-xs font-semibold text-white hover:bg-[#1D2939]"
                  >
                    <Store className="h-3.5 w-3.5" aria-hidden="true" />
                    Shop Inside App
                  </Link>
                  <Link
                    href={`/shop/${shop.slug}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D0D5DD] px-4 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC]"
                  >
                    Open Public Website
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </CustomerShell>
  );
}
