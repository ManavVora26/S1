import React from "react";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { requirePageUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db/prisma";
import { getCustomerCartSummary } from "@/services/cart.service";
import { normalizeLocale } from "@/lib/i18n/translations";
import { CustomerShell } from "@/components/shared/CustomerShell";
import { OrderTrackingClient } from "@/components/customer/OrderTrackingClient";

export const dynamic = "force-dynamic";

export default async function CustomerOrderTrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const user = await requirePageUser(["CUSTOMER"]);
  const { id } = await params;
  const sp = await searchParams;
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("gv_lang")?.value);

  const [cart, order] = await Promise.all([
    getCustomerCartSummary(user.id),
    prisma.order.findUnique({
      where: { id },
      include: {
        shop: {
          select: { id: true, name: true, slug: true, address: true, city: true, phone: true },
        },
        deliveryPartner: {
          select: {
            vehicleType: true,
            vehicleNumber: true,
            user: { select: { name: true, phone: true } },
          },
        },
        items: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    }),
  ]);

  if (!order || order.customerId !== user.id) {
    notFound();
  }

  const serializedOrder = {
    ...order,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    addressSnapshot: (order.addressSnapshot ?? {}) as Record<string, string>,
    statusHistory: order.statusHistory.map((h) => ({
      ...h,
      createdAt: h.createdAt.toISOString(),
    })),
  };

  return (
    <CustomerShell user={user} cartCount={cart.itemCount} locale={locale}>
      <OrderTrackingClient
        initialOrder={serializedOrder}
        justPlaced={sp.placed === "1"}
      />
    </CustomerShell>
  );
}
