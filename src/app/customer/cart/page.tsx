import React from "react";
import { cookies } from "next/headers";
import { requirePageUser } from "@/lib/auth/guards";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { CartClient } from "@/components/customer/CartClient";

export const dynamic = "force-dynamic";

export default async function CustomerCartPage() {
  const user = await requirePageUser(["CUSTOMER"]);
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);
  const cart = await getCustomerCartSummary(user.id);

  return (
    <CustomerShell user={user} cartCount={cart.itemCount} locale={locale}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Review quantities and proceed to immediate or scheduled delivery.
          </p>
        </div>

        <CartClient initialCart={cart} />
      </div>
    </CustomerShell>
  );
}
