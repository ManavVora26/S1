import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const user = await requirePageUser(["ADMIN"]);

  const [orders, unreadNotifications] = await Promise.all([
    prisma.order.findMany({
      include: {
        customer: { select: { name: true, phone: true, email: true } },
        shop: { select: { name: true, slug: true } },
        deliveryPartner: {
          select: {
            vehicleType: true,
            vehicleNumber: true,
            user: { select: { name: true, phone: true } },
          },
        },
        items: {
          select: {
            id: true,
            productNameSnapshot: true,
            quantity: true,
            lineTotalPaise: true,
          },
        },
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  const serialized = orders.map((o) => ({
    ...o,
    deliveryCode: undefined,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    statusHistory: o.statusHistory.map((h) => ({
      ...h,
      createdAt: h.createdAt.toISOString(),
    })),
  }));

  return (
    <AdminPortalShell userName={user.name} unreadNotifications={unreadNotifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            All Platform Orders
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Immutable order audit view across customers, merchants, and delivery partners.
          </p>
        </div>

        <AdminOrdersClient initialOrders={serialized} />
      </div>
    </AdminPortalShell>
  );
}
