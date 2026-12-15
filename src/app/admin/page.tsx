import React from "react";
import Link from "next/link";
import {
  Store,
  Users,
  Truck,
  ClipboardList,
  CheckCircle2,
  XCircle,
  IndianRupee,
} from "lucide-react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { AdminResetButton } from "@/components/admin/AdminResetButton";
import { isDemoMode } from "@/lib/config/demo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requirePageUser(["ADMIN"]);

  const [
    shopsCount,
    customersCount,
    partnersCount,
    orders,
    auditLogs,
    unreadNotifications,
  ] = await Promise.all([
    prisma.shop.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.deliveryPartner.count(),
    prisma.order.findMany({
      include: {
        customer: { select: { name: true } },
        shop: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { actor: { select: { name: true, role: true } } },
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  let completedOrders = 0;
  let cancelledOrders = 0;
  let demoPlatformRevenuePaise = 0;

  for (const o of orders) {
    if (o.orderStatus === "DELIVERED") {
      completedOrders++;
      demoPlatformRevenuePaise += Math.round(o.totalPaise * 0.05);
    } else if (o.orderStatus === "CANCELLED" || o.orderStatus === "REJECTED") {
      cancelledOrders++;
    }
  }

  const kpis = [
    { label: "Registered Shops", value: String(shopsCount), icon: Store },
    { label: "Total Customers", value: String(customersCount), icon: Users },
    { label: "Delivery Partners", value: String(partnersCount), icon: Truck },
    { label: "Total Orders", value: String(orders.length), icon: ClipboardList },
    { label: "Completed Orders", value: String(completedOrders), icon: CheckCircle2 },
    { label: "Cancelled / Rejected", value: String(cancelledOrders), icon: XCircle },
    { label: "Demo Platform Revenue (5% est.)", value: formatINR(demoPlatformRevenuePaise), icon: IndianRupee },
  ];

  return (
    <AdminPortalShell userName={user.name} unreadNotifications={unreadNotifications}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
              Platform Administration Overview
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Central governance, order oversight, and demo controls.
            </p>
          </div>
          {isDemoMode() && <AdminResetButton />}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="rounded-xl border border-[#EAECF0] bg-white p-5"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#667085]">
                  <span>{k.label}</span>
                  <Icon className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#101828]">{k.value}</p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Recent Orders */}
          <section className="rounded-xl border border-[#EAECF0] bg-white lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#EAECF0] px-5 py-4">
              <h2 className="text-base font-bold text-[#101828]">Recent Platform Orders</h2>
              <Link href="/admin/orders" className="text-xs font-semibold text-[#0284C7] hover:underline">
                View all →
              </Link>
            </div>
            <div tabIndex={0} role="region" aria-label="Recent platform orders" className="gv-table-region">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0]">
                  {orders.slice(0, 8).map((o) => (
                    <tr key={o.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-semibold text-[#101828]">
                        {o.orderNumber}
                        <span className="block text-[11px] font-normal text-[#667085]">
                          {o.shop.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#344054]">{o.customer.name}</td>
                      <td className="px-4 py-3 font-semibold text-[#101828]">
                        {formatINR(o.totalPaise)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={o.orderStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Audit Log */}
          <section className="rounded-xl border border-[#EAECF0] bg-white p-5 lg:col-span-5">
            <h2 className="text-base font-bold text-[#101828]">Immutable Audit Log</h2>
            <p className="mt-0.5 text-xs text-[#667085]">
              Every sensitive admin change is recorded here.
            </p>
            <ul className="mt-4 space-y-3 text-xs">
              {auditLogs.map((log) => (
                <li
                  key={log.id}
                  className="rounded-lg border border-[#EAECF0] bg-[#F8FAFC] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#101828]">{log.action}</span>
                    <span className="text-[11px] text-[#667085]">
                      {formatDateTimeIST(log.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-[#475467]">
                    {log.entityType} ({log.entityId}) • Actor:{" "}
                    {log.actor ? `${log.actor.name} (${log.actor.role})` : "System"}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </AdminPortalShell>
  );
}
