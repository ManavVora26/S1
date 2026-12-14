import React from "react";
import { Truck } from "lucide-react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { DeliveryPortalShell } from "@/components/delivery/DeliveryPortalShell";
import { StatusBadge } from "@/components/ui/StatusBadge";

export const dynamic = "force-dynamic";

export default async function DeliveryProfilePage() {
  const user = await requirePageUser(["DELIVERY_PARTNER"]);
  const [partner, unreadNotifications] = await Promise.all([
    prisma.deliveryPartner.findUniqueOrThrow({ where: { userId: user.id } }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  return (
    <DeliveryPortalShell
      userName={user.name}
      vehicleType={partner.vehicleType}
      isOnline={partner.isOnline}
      unreadNotifications={unreadNotifications}
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Partner Profile
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Registered vehicle and service area details.
          </p>
        </div>

        <section className="rounded-xl border border-[#EAECF0] bg-white p-6">
          <div className="flex items-center gap-4 border-b border-[#EAECF0] pb-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#101828] text-[#38BDF8]">
              <Truck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#101828]">{user.name}</h2>
              <p className="text-xs text-[#667085]">{user.phone} • {user.email}</p>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#667085]">Vehicle Type</dt>
              <dd className="mt-1 font-semibold text-[#101828]">{partner.vehicleType}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#667085]">Vehicle Number (Demo)</dt>
              <dd className="mt-1 font-mono font-semibold text-[#101828]">
                {partner.vehicleNumber || "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#667085]">Service Area</dt>
              <dd className="mt-1 font-semibold text-[#101828]">{partner.serviceArea}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#667085]">Availability &amp; Approval</dt>
              <dd className="mt-1 flex items-center gap-2">
                <StatusBadge status={partner.verificationStatus} />
                <StatusBadge
                  status={partner.isOnline ? "APPROVED" : "SUSPENDED"}
                  customLabel={partner.isOnline ? "Online" : "Offline"}
                />
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </DeliveryPortalShell>
  );
}
