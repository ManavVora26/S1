import React from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { CheckoutClient } from "@/components/customer/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CustomerCheckoutPage() {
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

  if (!cart.shop || cart.items.length === 0 || !cart.quote.meetsMinimumOrder) {
    redirect("/customer/cart");
  }

  return (
    <CustomerShell user={user} cartCount={cart.itemCount} locale={locale}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">Checkout</h1>
          <p className="mt-1 text-sm text-[#667085]">
            Confirm delivery details, time preference, and demo payment method.
          </p>
        </div>

        <CheckoutClient cart={cart} addresses={addresses} />
      </div>
    </CustomerShell>
  );
}
