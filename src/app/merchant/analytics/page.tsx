import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function MerchantAnalyticsPage() {
  const user = await requirePageUser(["MERCHANT"]);
  const { shop } = await getMerchantAndPrimaryShop(user.id);

  const [orders, topItems, unreadNotifications] = await Promise.all([
    prisma.order.findMany({
      where: { shopId: shop.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.orderItem.groupBy({
      by: ["productNameSnapshot"],
      where: {
        order: { shopId: shop.id, orderStatus: { notIn: ["REJECTED", "CANCELLED"] } },
      },
      _sum: { quantity: true, lineTotalPaise: true },
      orderBy: { _sum: { lineTotalPaise: "desc" } },
      take: 6,
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  const validOrders = orders.filter(
    (o) => o.orderStatus !== "REJECTED" && o.orderStatus !== "CANCELLED"
  );
  const deliveredOrders = orders.filter((o) => o.orderStatus === "DELIVERED");
  const grossSalesPaise = validOrders.reduce((s, o) => s + o.totalPaise, 0);
  const avgBasketPaise =
    validOrders.length > 0 ? Math.round(grossSalesPaise / validOrders.length) : 0;

  return (
    <MerchantPortalShell
      userName={user.name}
      shopName={shop.name}
      shopSlug={shop.slug}
      isOpen={shop.isOpen}
      unreadNotifications={unreadNotifications}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
              Business Overview &amp; Analytics
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Calculated directly from PostgreSQL orders. Labelled as pilot demo dataset.
            </p>
          </div>
          <span className="rounded-full border border-[#FEDF89] bg-[#FFFAEB] px-3 py-1 text-xs font-semibold text-[#B54708]">
            DEMO DATASET ANALYTICS
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <p className="text-xs font-medium text-[#667085]">Gross Order Value (Valid)</p>
            <p className="mt-2 text-2xl font-bold text-[#101828]">
              {formatINR(grossSalesPaise)}
            </p>
          </div>
          <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <p className="text-xs font-medium text-[#667085]">Total Orders</p>
            <p className="mt-2 text-2xl font-bold text-[#101828]">{orders.length}</p>
          </div>
          <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <p className="text-xs font-medium text-[#667085]">Delivered Orders</p>
            <p className="mt-2 text-2xl font-bold text-[#12B76A]">
              {deliveredOrders.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <p className="text-xs font-medium text-[#667085]">Average Basket Value</p>
            <p className="mt-2 text-2xl font-bold text-[#101828]">
              {formatINR(avgBasketPaise)}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <h2 className="text-base font-bold text-[#101828]">Best-Selling Products</h2>
            <ul className="mt-4 divide-y divide-[#EAECF0] text-sm">
              {topItems.map((item) => (
                <li
                  key={item.productNameSnapshot}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-medium text-[#101828]">
                      {item.productNameSnapshot}
                    </p>
                    <p className="text-xs text-[#667085]">
                      {item._sum.quantity ?? 0} unit(s) ordered
                    </p>
                  </div>
                  <span className="font-semibold text-[#101828]">
                    {formatINR(item._sum.lineTotalPaise ?? 0)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-[#EAECF0] bg-white p-5">
            <h2 className="text-base font-bold text-[#101828]">Recent Order Activity</h2>
            <ul className="mt-4 divide-y divide-[#EAECF0] text-sm">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-[#101828]">{o.orderNumber}</p>
                    <p className="text-xs text-[#667085]">
                      {formatDateTimeIST(o.createdAt)} • {o.orderStatus.replace(/_/g, " ")}
                    </p>
                  </div>
                  <span className="font-semibold text-[#101828]">
                    {formatINR(o.totalPaise)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </MerchantPortalShell>
  );
}
