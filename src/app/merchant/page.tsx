import React from "react";
import Link from "next/link";
import {
  ClipboardList,
  IndianRupee,
  Clock,
  CheckCircle2,
  Package,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AiMerchantAssistantDemo, WhatsAppDemoPreview } from "@/components/shared/DemoWidgets";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function MerchantDashboardPage() {
  const user = await requirePageUser(["MERCHANT"]);
  const { shop } = await getMerchantAndPrimaryShop(user.id);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    todaysOrdersCount,
    allOrders,
    activeProductsCount,
    lowStockProducts,
    recentOrders,
    unreadNotifications,
  ] = await Promise.all([
    prisma.order.count({
      where: { shopId: shop.id, createdAt: { gte: startOfToday } },
    }),
    prisma.order.findMany({
      where: { shopId: shop.id },
      select: { orderStatus: true, totalPaise: true },
    }),
    prisma.product.count({ where: { shopId: shop.id, isActive: true } }),
    prisma.product.findMany({
      where: { shopId: shop.id, isActive: true, stock: { lte: 5 } },
      select: { id: true, name: true, sku: true, stock: true, unit: true },
      orderBy: { stock: "asc" },
    }),
    prisma.order.findMany({
      where: { shopId: shop.id },
      include: {
        customer: { select: { name: true, phone: true } },
        items: { select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  const pendingStatuses = new Set(["PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP"]);
  let pendingOrdersCount = 0;
  let completedOrdersCount = 0;
  let totalSalesPaise = 0;

  for (const o of allOrders) {
    if (pendingStatuses.has(o.orderStatus)) pendingOrdersCount++;
    if (o.orderStatus === "DELIVERED") completedOrdersCount++;
    if (o.orderStatus !== "REJECTED" && o.orderStatus !== "CANCELLED") {
      totalSalesPaise += o.totalPaise;
    }
  }

  const statCards = [
    { label: "Today's Orders", value: String(todaysOrdersCount), icon: ClipboardList },
    { label: "Total Sales (Demo)", value: formatINR(totalSalesPaise), icon: IndianRupee },
    { label: "Pending / Active", value: String(pendingOrdersCount), icon: Clock },
    { label: "Completed Orders", value: String(completedOrdersCount), icon: CheckCircle2 },
    { label: "Active Products", value: String(activeProductsCount), icon: Package },
    { label: "Low-Stock Items", value: String(lowStockProducts.length), icon: AlertTriangle },
  ];

  return (
    <MerchantPortalShell
      userName={user.name}
      shopName={shop.name}
      shopSlug={shop.slug}
      isOpen={shop.isOpen}
      unreadNotifications={unreadNotifications}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
              Merchant Overview
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Live database figures for {shop.name} ({shop.city}).
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/shop/${shop.slug}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC]"
            >
              Open Storefront
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/merchant/orders"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#101828] px-4 text-xs font-semibold text-white hover:bg-[#1D2939]"
            >
              Manage Orders
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-xl border border-[#EAECF0] bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#667085]">{card.label}</span>
                  <Icon className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#101828]">{card.value}</p>
              </div>
            );
          })}
        </div>

        {/* Recent Orders Table */}
        <section className="rounded-xl border border-[#EAECF0] bg-white">
          <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
            <h2 className="text-base font-bold text-[#101828]">Recent Orders</h2>
            <Link
              href="/merchant/orders"
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              View all orders →
            </Link>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Recent merchant orders"
            className="gv-table-region"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Delivery</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-semibold text-[#101828] whitespace-nowrap">
                      {o.orderNumber}
                      <span className="block text-[11px] font-normal text-[#667085]">
                        {formatDateTimeIST(o.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#344054]">{o.customer.name}</td>
                    <td className="px-4 py-3 text-[#475467]">{o.items.length}</td>
                    <td className="px-4 py-3 font-semibold text-[#101828]">
                      {formatINR(o.totalPaise)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475467]">
                      {o.deliveryType === "SCHEDULED"
                        ? `${o.scheduledDate} (${o.scheduledSlot})`
                        : "Immediate"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.orderStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/merchant/orders/${o.id}`}
                        className="inline-flex h-8 items-center rounded-md border border-[#D0D5DD] bg-white px-3 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC]"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low Stock Alert + AI Assistant + WhatsApp Preview */}
        <div className="grid gap-6 lg:grid-cols-2">
          <AiMerchantAssistantDemo
            todaysOrdersCount={todaysOrdersCount}
            pendingOrdersCount={pendingOrdersCount}
            lowStockCount={lowStockProducts.length}
          />
          <WhatsAppDemoPreview shopSlug={shop.slug} />
        </div>
      </div>
    </MerchantPortalShell>
  );
}
