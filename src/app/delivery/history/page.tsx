import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { DeliveryPortalShell } from "@/components/delivery/DeliveryPortalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/StateBlocks";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function DeliveryHistoryPage() {
  const user = await requirePageUser(["DELIVERY_PARTNER"]);
  const partner = await prisma.deliveryPartner.findUniqueOrThrow({
    where: { userId: user.id },
  });

  const [deliveries, unreadNotifications] = await Promise.all([
    prisma.delivery.findMany({
      where: { deliveryPartnerId: partner.id },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            totalPaise: true,
            orderStatus: true,
            shop: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  return (
    <DeliveryPortalShell
      userName={user.name}
      vehicleType={partner.vehicleType}
      isOnline={partner.isOnline}
      unreadNotifications={unreadNotifications}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Delivery History
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Verified pickup and completion records.
          </p>
        </div>

        {deliveries.length === 0 ? (
          <EmptyState
            title="No completed deliveries yet"
            description="Accept and complete a delivery request to view your earnings history."
          />
        ) : (
          <div className="rounded-xl border border-[#EAECF0] bg-white">
            <div
              tabIndex={0}
              role="region"
              aria-label="Delivery history table"
              className="gv-table-region"
            >
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-[#EAECF0] bg-[#F8FAFC] text-xs font-semibold text-[#667085]">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Shop</th>
                    <th className="px-4 py-3">Completed At</th>
                    <th className="px-4 py-3">Delivery Fee</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0]">
                  {deliveries.map((d) => (
                    <tr key={d.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-semibold text-[#101828]">
                        {d.order.orderNumber}
                      </td>
                      <td className="px-4 py-3 text-[#344054]">{d.order.shop.name}</td>
                      <td className="px-4 py-3 text-xs text-[#667085]">
                        {d.deliveredAt ? formatDateTimeIST(d.deliveredAt) : "In progress"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#067647]">
                        {formatINR(d.deliveryFeePaise)}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#475467]">
                        {d.confirmationStatus.replace(/_/g, " ")}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={d.order.orderStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DeliveryPortalShell>
  );
}
