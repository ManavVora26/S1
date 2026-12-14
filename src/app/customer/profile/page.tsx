import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { User, MapPin, ClipboardList, Globe } from "lucide-react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";

export const dynamic = "force-dynamic";

export default async function CustomerProfilePage() {
  const user = await requirePageUser(["CUSTOMER"]);
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);

  const [cart, addressCount, orderCount] = await Promise.all([
    getCustomerCartSummary(user.id),
    prisma.address.count({ where: { userId: user.id } }),
    prisma.order.count({ where: { customerId: user.id } }),
  ]);

  return (
    <CustomerShell user={user} cartCount={cart.itemCount} locale={locale}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
            Customer Profile
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            Manage your account details, saved Surendranagar addresses, and language.
          </p>
        </div>

        <section className="rounded-xl border border-[#EAECF0] bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#101828] text-white">
              <User className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#101828]">{user.name}</h2>
              <p className="text-xs text-[#667085]">
                {user.email} • {user.phone}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-[#EAECF0] pt-5 sm:grid-cols-2">
            <Link
              href="/customer/addresses"
              className="flex items-center justify-between rounded-xl border border-[#EAECF0] bg-[#F8FAFC] p-4 hover:bg-[#EAECF0]/50"
            >
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#101828]">Saved Addresses</p>
                  <p className="text-xs text-[#667085]">{addressCount} Surendranagar address(es)</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#0284C7]">Manage</span>
            </Link>

            <Link
              href="/customer/orders"
              className="flex items-center justify-between rounded-xl border border-[#EAECF0] bg-[#F8FAFC] p-4 hover:bg-[#EAECF0]/50"
            >
              <div className="flex items-center gap-3">
                <ClipboardList className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#101828]">Order History</p>
                  <p className="text-xs text-[#667085]">{orderCount} total order(s)</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#0284C7]">View</span>
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-[#EAECF0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-[#101828]">
                  Preferred Language
                </h2>
                <p className="text-xs text-[#667085]">
                  Switch between English, Hindi, and Gujarati.
                </p>
              </div>
            </div>
            <LanguageSwitcher currentLocale={locale} />
          </div>
        </section>
      </div>
    </CustomerShell>
  );
}
