import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { AdminCustomersClient } from "@/components/admin/AdminCustomersClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const user = await requirePageUser(["ADMIN"]);

  const [customers, unreadNotifications] = await Promise.all([
    prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        _count: { select: { ordersAsCustomer: true } },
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
            Customer Accounts
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Inspect customer accounts, order counts, and account status.
          </p>
        </div>

        <AdminCustomersClient initialCustomers={customers} />
      </div>
    </AdminPortalShell>
  );
}
