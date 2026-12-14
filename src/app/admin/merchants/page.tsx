import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { AdminMerchantsClient } from "@/components/admin/AdminMerchantsClient";

export const dynamic = "force-dynamic";

export default async function AdminMerchantsPage() {
  const user = await requirePageUser(["ADMIN"]);

  const [shops, unreadNotifications] = await Promise.all([
    prisma.shop.findMany({
      include: {
        merchant: {
          include: {
            user: { select: { name: true, email: true, phone: true } },
          },
        },
        _count: { select: { products: true, orders: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  return (
    <AdminPortalShell userName={user.name} unreadNotifications={unreadNotifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Shops &amp; Merchant Governance
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Approve, suspend, or inspect registered independent businesses.
          </p>
        </div>

        <AdminMerchantsClient initialShops={shops} />
      </div>
    </AdminPortalShell>
  );
}
