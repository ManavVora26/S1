import React from "react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getMerchantAndPrimaryShop } from "@/services/merchant.service";
import { MerchantPortalShell } from "@/components/merchant/MerchantPortalShell";
import { AiMerchantAssistantDemo, WhatsAppDemoPreview } from "@/components/shared/DemoWidgets";

export const dynamic = "force-dynamic";

export default async function MerchantSettingsPage() {
  const user = await requirePageUser(["MERCHANT"]);
  const { merchant, shop } = await getMerchantAndPrimaryShop(user.id);
  const unreadNotifications = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return (
    <MerchantPortalShell
      userName={user.name}
      shopName={shop.name}
      shopSlug={shop.slug}
      isOpen={shop.isOpen}
      unreadNotifications={unreadNotifications}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Merchant Account &amp; Demo Tools
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Business verification profile and roadmap previews for WhatsApp and AI.
          </p>
        </div>

        <section className="rounded-xl border border-[#EAECF0] bg-white p-6 text-sm">
          <h2 className="text-base font-bold text-[#101828]">Business Profile</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#667085]">Owner Name</dt>
              <dd className="mt-0.5 font-semibold text-[#101828]">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#667085]">Registered Email</dt>
              <dd className="mt-0.5 font-semibold text-[#101828]">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#667085]">Business Name</dt>
              <dd className="mt-0.5 font-semibold text-[#101828]">{merchant.businessName}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#667085]">Verification Status</dt>
              <dd className="mt-0.5 font-semibold text-[#067647]">
                {merchant.verificationStatus}
              </dd>
            </div>
          </dl>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <AiMerchantAssistantDemo />
          <WhatsAppDemoPreview shopSlug={shop.slug} />
        </div>
      </div>
    </MerchantPortalShell>
  );
}
