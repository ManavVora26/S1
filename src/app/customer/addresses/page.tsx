import React from "react";
import { cookies } from "next/headers";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { AddressesClient } from "@/components/customer/AddressesClient";

export const dynamic = "force-dynamic";

export default async function CustomerAddressesPage() {
  const user = await requirePageUser(["CUSTOMER"]);
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);

  const [cart, addresses] = await Promise.all([
    getCustomerCartSummary(user.id),
    prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <CustomerShell user={user} cartCount={cart.itemCount} locale={locale}>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Saved Delivery Addresses
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Pilot service area: Surendranagar, Gujarat.
          </p>
        </div>

        <AddressesClient initialAddresses={addresses} />
      </div>
    </CustomerShell>
  );
}
