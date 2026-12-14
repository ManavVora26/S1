import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminDeliveriesPage() {
  const user = await requirePageUser(["ADMIN"]);

  const [partners, unreadNotifications] = await Promise.all([
    prisma.deliveryPartner.findMany({
      include: {
        user: { select: { name: true, email: true, phone: true, isActive: true } },
        deliveries: {
          include: {
            order: {
              select: { orderNumber: true, orderStatus: true, totalPaise: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  return (
    <AdminPortalShell userName={user.name} unreadNotifications={unreadNotifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Delivery Partner Network
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Monitor availability, active jobs, and completed deliveries.
          </p>
        </div>

        <div className="space-y-4">
          {partners.map((p) => {
            const activeJobs = p.deliveries.filter((d) => d.status !== "DELIVERED");
            const completedJobs = p.deliveries.filter((d) => d.status === "DELIVERED");
            return (
              <div
                key={p.id}
                className="rounded-xl border border-[#EAECF0] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-[#101828]">{p.user.name}</h2>
                      <StatusBadge status={p.verificationStatus} />
                      <StatusBadge
                        status={p.isOnline ? "APPROVED" : "SUSPENDED"}
                        customLabel={p.isOnline ? "Online" : "Offline"}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[#475467]">
                      {p.vehicleType} ({p.vehicleNumber || "Demo"}) • {p.serviceArea} •{" "}
                      {p.user.phone}
                    </p>
                  </div>

                  <div className="flex gap-4 text-xs">
                    <div className="rounded-lg bg-[#F8FAFC] px-3 py-2 text-center">
                      <span className="block font-bold text-[#101828] text-base">
                        {activeJobs.length}
                      </span>
                      <span className="text-[#667085]">Active</span>
                    </div>
                    <div className="rounded-lg bg-[#F8FAFC] px-3 py-2 text-center">
                      <span className="block font-bold text-[#12B76A] text-base">
                        {completedJobs.length}
                      </span>
                      <span className="text-[#667085]">Completed</span>
                    </div>
                  </div>
                </div>

                {p.deliveries.length > 0 && (
                  <div className="mt-4 border-t border-[#EAECF0] pt-3">
                    <p className="text-xs font-semibold text-[#667085]">Recent Assignments</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {p.deliveries.slice(0, 6).map((d) => (
                        <div
                          key={d.id}
                          className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#101828]">
                              {d.order.orderNumber}
                            </p>
                            <p className="text-[11px] text-[#667085]">
                              {d.deliveredAt
                                ? formatDateTimeIST(d.deliveredAt)
                                : "In transit"}
                            </p>
                          </div>
                          <div className="text-right">
                            <StatusBadge status={d.order.orderStatus} />
                            <p className="mt-0.5 text-[11px] text-[#475467]">
                              Fee {formatINR(d.deliveryFeePaise)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AdminPortalShell>
  );
}
