import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { ClipboardList, ArrowRight } from "lucide-react";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/StateBlocks";
import { formatDateTimeIST, formatINR } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function CustomerOrdersPage() {
  const user = await requirePageUser(["CUSTOMER"]);
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);

  const [cart, orders] = await Promise.all([
    getCustomerCartSummary(user.id),
    prisma.order.findMany({
      where: { customerId: user.id },
      include: {
        shop: { select: { name: true, slug: true } },
        items: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <CustomerShell user={user} cartCount={cart.itemCount} locale={locale}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#101828] sm:text-3xl">
              Your Orders
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Track live status updates and inspect past receipts.
            </p>
          </div>
          <Link
            href="/customer"
            className="inline-flex h-9 items-center rounded-lg bg-[#101828] px-4 text-xs font-semibold text-white hover:bg-[#1D2939]"
          >
            Browse Marketplace
          </Link>
        </div>

        {orders.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-6 w-6" aria-hidden="true" />}
            title="No orders placed yet"
            description="Place your first local order from Neighbourhood Demo Store to track it here."
            action={
              <Link
                href="/customer"
                className="inline-flex h-10 items-center rounded-lg bg-[#101828] px-5 text-sm font-semibold text-white"
              >
                Explore Products
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAECF0] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-bold text-[#101828]">
                      {order.orderNumber}
                    </span>
                    <StatusBadge status={order.orderStatus} />
                    <StatusBadge status={order.paymentStatus} />
                  </div>
                  <p className="text-sm font-medium text-[#344054]">
                    {order.shop.name} • {order.items.length} item(s)
                  </p>
                  <p className="text-xs text-[#667085]">
                    {formatDateTimeIST(order.createdAt)} •{" "}
                    {order.deliveryType === "SCHEDULED"
                      ? `Scheduled: ${order.scheduledDate} (${order.scheduledSlot})`
                      : "Immediate delivery"}{" "}
                    • {order.paymentMethod.replace(/_/g, " ")}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <span className="text-lg font-bold text-[#101828]">
                    {formatINR(order.totalPaise)}
                  </span>
                  <Link
                    href={`/customer/orders/${order.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC]"
                  >
                    View &amp; Track
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerShell>
  );
}
