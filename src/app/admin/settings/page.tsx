import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import { AdminResetButton } from "@/components/admin/AdminResetButton";
import { isDemoMode } from "@/lib/config/demo";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await requirePageUser(["ADMIN"]);

  const [pricingSetting, unreadNotifications] = await Promise.all([
    prisma.platformSetting.findUnique({ where: { key: "delivery_pricing" } }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  const val = (pricingSetting?.value ?? {
    baseDeliveryFeePaise: 2500,
    defaultMinimumOrderPaise: 9900,
    freeDeliveryThresholdPaise: 49900,
  }) as {
    baseDeliveryFeePaise: number;
    defaultMinimumOrderPaise: number;
    freeDeliveryThresholdPaise: number;
  };

  return (
    <AdminPortalShell userName={user.name} unreadNotifications={unreadNotifications}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Platform Settings &amp; Demo Reset
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Configure pilot pricing parameters or reset the demo dataset cleanly.
          </p>
        </div>

        <AdminSettingsClient initialPricing={val} />

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-5">
          <div>
            <h2 className="text-sm font-bold text-[#B42318]">
              Demo Presentation Reset
            </h2>
            <p className="mt-1 text-xs text-[#B42318]">
              Restore all 4 demo accounts, 28 products, and sample orders while preserving platform configuration.
            </p>
          </div>
          {isDemoMode() && <AdminResetButton />}
        </section>
      </div>
    </AdminPortalShell>
  );
}
